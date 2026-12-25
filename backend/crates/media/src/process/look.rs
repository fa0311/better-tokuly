//! The look of a video (`VideoLook`): a colour filter and a drawing that every
//! frame gets when the upload is processed, chosen by its owner beforehand.
//!
//! Both are part of the encoder's filter chain, ahead of everything made from
//! the upload. The drawing is rendered once, by resvg, as a transparent picture
//! the size of a frame; clients show the same strokes as SVG.
use std::{fmt::Write as _, path::Path};

use anyhow::Context as _;
use resvg::{tiny_skia, usvg};
use tokuly_core::prelude::*;
use tokuly_proto::media::{Stroke, VideoLook};

use super::{ProcessError, ProcessResult, blocking, ffmpeg::VideoStream};

/// Numbers of a colour matrix: three rows of four.
const COLORS: usize = 12;

/// Checks what the field rules of the message cannot say.
pub(crate) fn check(look: &VideoLook) -> AppResult<()> {
    ensure!(matches!(look.colors.len(), 0 | COLORS), invalid, "LOOK_INVALID", "colors takes {COLORS} numbers, or none");
    ensure!(
        look.strokes.iter().all(|stroke| stroke.points.len() % 2 == 0),
        invalid,
        "LOOK_INVALID",
        "points takes x and y in turn"
    );
    Ok(())
}

/// Whether the look changes nothing.
pub(crate) fn is_plain(look: &VideoLook) -> bool {
    look.colors.is_empty() && look.strokes.is_empty()
}

pub(crate) async fn load(db: &sqlx::PgPool, asset_id: Uuid) -> AppResult<Option<VideoLook>> {
    let look: Option<sqlx::types::Json<VideoLook>> =
        sqlx::query_scalar("SELECT look FROM media_looks WHERE asset_id = $1")
            .bind(asset_id)
            .fetch_optional(db)
            .await?;
    Ok(look.map(|look| look.0))
}

/// The look as filters for `video`'s frames, each followed by a comma. A
/// drawing is rendered into `work`.
pub(super) async fn filters(look: VideoLook, video: &VideoStream, work: &Path) -> ProcessResult<String> {
    let mut filters = String::new();
    // Colours are worked on as RGB, which takes the frame's own matrix, and go back as BT.709, said so.
    filters.push_str("format=rgb24,");
    if look.colors.len() == COLORS {
        filters.push_str(&color_filter(&look.colors));
    }
    if !look.strokes.is_empty() {
        let (width, height) = (video.width, video.height);
        let drawing = work.join("drawing.png");
        let svg = drawing_svg(&look.strokes, width, height);
        let png = blocking(move || {
            render(&svg, width, height).map_err(|e| ProcessError::transient(format!("the drawing: {e:#}")))
        })
        .await?;
        tokio::fs::write(&drawing, png).await?;
        // Frames of pixels that are not square are stretched first, as they are shown.
        let _ = write!(
            filters,
            "scale={width}:{height},setsar=1[plain];movie=filename={}[drawing];[plain][drawing]overlay=format=rgb,",
            escaped(&drawing.to_string_lossy())
        );
    }
    filters.push_str("scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,");
    Ok(filters)
}

fn color_filter(colors: &[f32]) -> String {
    let mut options = Vec::with_capacity(COLORS);
    for (row, out) in colors.as_chunks::<4>().0.iter().zip(["r", "g", "b"]) {
        for (value, from) in row.iter().zip(["r", "g", "b", "a"]) {
            options.push(format!("{out}{from}={value}"));
        }
    }
    // The alpha of a frame is 1 everywhere: its column is what is added.
    format!("format=rgba,colorchannelmixer={},", options.join(":"))
}

fn drawing_svg(strokes: &[Stroke], width: u32, height: u32) -> String {
    let mut svg = format!(
        r#"<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" fill="none" stroke-linecap="round" stroke-linejoin="round">"#
    );
    for stroke in strokes {
        let mut points = stroke.points.as_chunks::<2>().0.iter().map(|[x, y]| (x * width as f32, y * height as f32));
        let Some((x, y)) = points.next() else { continue };
        // A line to where it starts: the round ends make a dot of it.
        let _ = write!(svg, r#"<path d="M{x} {y}L{x} {y}"#);
        for (x, y) in points {
            let _ = write!(svg, "L{x} {y}");
        }
        let _ = write!(svg, r#"" stroke="{}" stroke-width="{}"/>"#, stroke.color, stroke.width * width as f32);
    }
    svg.push_str("</svg>");
    svg
}

fn render(svg: &str, width: u32, height: u32) -> anyhow::Result<Vec<u8>> {
    let tree = usvg::Tree::from_str(svg, &usvg::Options::default(), &usvg::Resolvers::default())?;
    let mut pixmap = tiny_skia::Pixmap::new(width, height).context("a frame without a size")?;
    resvg::render(&tree, tiny_skia::Transform::identity(), &mut pixmap.as_mut());
    Ok(pixmap.encode_png()?)
}

/// `value` as an option of a filter within a filter graph: escaped for the
/// option list, and that once more for the graph.
fn escaped(value: &str) -> String {
    let escape = |value: &str, special: &str| {
        value.chars().fold(String::new(), |mut out, c| {
            if special.contains(c) {
                out.push('\\');
            }
            out.push(c);
            out
        })
    };
    escape(&escape(value, "\\':"), "\\'[],;")
}

#[cfg(test)]
mod tests {
    use super::*;

    fn stroke(points: &[f32]) -> Stroke {
        Stroke { color: "#ff0000".into(), width: 0.1, points: points.to_vec(), ..Default::default() }
    }

    #[test]
    fn a_look_takes_a_whole_matrix_and_whole_points() {
        let look = |colors: usize, points: &[f32]| VideoLook {
            colors: vec![0.5; colors],
            strokes: vec![stroke(points)],
            ..Default::default()
        };
        assert!(check(&look(0, &[0.1, 0.2])).is_ok() && check(&look(12, &[0.1, 0.2, 0.3, 0.4])).is_ok());
        assert!(check(&look(9, &[0.1, 0.2])).is_err() && check(&look(12, &[0.1, 0.2, 0.3])).is_err());
    }

    #[test]
    fn a_drawing_is_rendered_where_it_was_drawn() {
        let svg = drawing_svg(&[stroke(&[0.5, 0.25])], 100, 200);
        let picture = ::image::load_from_memory(&render(&svg, 100, 200).unwrap()).unwrap().into_rgba8();
        assert_eq!(picture.dimensions(), (100, 200));
        assert_eq!(picture.get_pixel(50, 50).0, [255, 0, 0, 255], "one point is a dot");
        assert_eq!((picture.get_pixel(50, 60).0[3], picture.get_pixel(50, 150).0[3]), (0, 0));
    }

    #[test]
    fn a_path_is_escaped_for_the_filter_graph() {
        assert_eq!(escaped("/work/a.png"), "/work/a.png");
        assert_eq!(escaped("/it's:a,b"), r"/it\\\'s\\:a\,b");
    }
}
