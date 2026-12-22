//! `CutOutSubject` ("背景を消す") without the model: who may call it, what it
//! takes, how often, and what it answers when the models process is busy with
//! it, dies or is missing. The model itself is tested where a machine has it
//! (`cutout::tests`, ignored by default).
use crate::support;

use support::*;
use tokuly_core::{AppResult, model_calls::ModelService};
use tokuly_media::{MediaConfig, config::CutoutDevice};
use tokuly_proto::media::*;
use tokuly_testkit::ModelsProcess;

fn request(image: Vec<u8>) -> CutOutSubjectRequest {
    CutOutSubjectRequest { image, ..Default::default() }
}

async fn cut_out(
    h: &Harness,
    user: Option<&tokuly_testkit::TestUser>,
    image: Vec<u8>,
) -> Result<CutOutSubjectResponse, tokuly_testkit::RpcError> {
    h.rpc("CutOutSubject", user, &request(image)).await
}

#[tokio::test]
async fn only_a_signed_in_caller_may_cut_out() {
    let h = start().await;
    let error = cut_out(&h, None, png(40, 40)).await.unwrap_err();
    assert_eq!(error.code, "unauthenticated");
}

#[tokio::test]
async fn only_pictures_of_the_editor_s_size_are_taken() {
    let h = start().await;
    let alice = h.app.user("alice").await;
    let reason = |result: Result<CutOutSubjectResponse, tokuly_testkit::RpcError>| result.unwrap_err().reason;
    assert_eq!(reason(cut_out(&h, Some(&alice), Vec::new()).await), "IMAGE_INVALID");
    assert_eq!(reason(cut_out(&h, Some(&alice), b"not a picture".to_vec()).await), "IMAGE_INVALID");
    assert_eq!(reason(cut_out(&h, Some(&alice), png(1025, 10)).await), "IMAGE_TOO_LARGE");
}

#[tokio::test]
async fn a_server_without_the_model_says_so_and_the_editor_keeps_its_own_tools() {
    let h = start().await;
    let alice = h.app.user("alice").await;
    let error = cut_out(&h, Some(&alice), png(64, 48)).await.unwrap_err();
    assert_eq!((error.code.as_str(), error.reason.as_str()), ("unavailable", "CUTOUT_UNAVAILABLE"));
}

#[tokio::test]
async fn a_burst_of_cut_outs_is_cut_off_for_that_account_only() {
    let h = start().await;
    let alice = h.app.user("alice").await;
    let bob = h.app.user("bob").await;
    let attempts = futures::future::join_all((0..25).map(|_| cut_out(&h, Some(&alice), png(32, 32)))).await;
    let reasons: Vec<String> = attempts.into_iter().map(|a| a.unwrap_err().reason).collect();
    assert_eq!(reasons.iter().filter(|r| *r == "CUTOUT_UNAVAILABLE").count(), 20, "{reasons:?}");
    assert_eq!(reasons.iter().filter(|r| *r == "RATE_LIMITED").count(), 5, "{reasons:?}");
    assert_eq!(cut_out(&h, Some(&bob), png(32, 32)).await.unwrap_err().reason, "CUTOUT_UNAVAILABLE");
}

/// Stands in for the segmentation model: a white picture never comes back,
/// anything else is its own mask.
struct Mirror {
    stuck: std::sync::Arc<tokio::sync::Notify>,
}

#[async_trait::async_trait]
impl ModelService for Mirror {
    const NAME: &'static str = "cutout";
    const TIMEOUT: std::time::Duration = std::time::Duration::from_secs(100);
    const QUEUE: usize = 8;
    const MAX_REQUEST_BYTES: usize = 4 * 1024 * 1024;
    type Request = Vec<u8>;
    type Answer = Vec<u8>;

    async fn answer(&self, picture: Vec<u8>) -> AppResult<Vec<u8>> {
        if image::load_from_memory(&picture).unwrap().to_rgb8().get_pixel(0, 0).0 == [255; 3] {
            self.stuck.notify_one();
            std::future::pending::<()>().await;
        }
        Ok(picture)
    }
}

/// The API only passes the picture on: the models process answers, and when
/// it is killed in the middle of a cut-out (what running out of memory does)
/// that request fails at once with what the editors know, and the API goes on.
#[tokio::test]
async fn the_models_process_cuts_out_and_its_death_costs_one_cut_out() {
    let mut models = ModelsProcess::reserve();
    let url = models.url.clone();
    // Files that are not there: the API reads none.
    let cfg = MediaConfig {
        cutout_device: CutoutDevice::Gpu,
        cutout_onnxruntime: "/nowhere/libonnxruntime.so".into(),
        cutout_models: "/nowhere/cutout".into(),
        ..MediaConfig::default()
    };
    let h = start_configured(cfg, |core| core.models_url = url).await;
    let stuck = std::sync::Arc::new(tokio::sync::Notify::new());
    models.serve(h.app.core.keys.clone(), Mirror { stuck: stuck.clone() });
    let alice = h.app.user("alice").await;

    let picture = png(64, 48);
    assert_eq!(cut_out(&h, Some(&alice), picture.clone()).await.unwrap().mask, picture);

    let mut white = std::io::Cursor::new(Vec::new());
    image::RgbImage::from_pixel(8, 8, image::Rgb([255; 3])).write_to(&mut white, image::ImageFormat::Png).unwrap();
    let started = std::time::Instant::now();
    let (failed, ()) = tokio::join!(cut_out(&h, Some(&alice), white.into_inner()), async {
        stuck.notified().await;
        models.kill();
    });
    let error = failed.unwrap_err();
    assert_eq!((error.code.as_str(), error.reason.as_str()), ("unavailable", "CUTOUT_UNAVAILABLE"));

    // Nobody answers there now; the rest of the API does.
    let error = cut_out(&h, Some(&alice), picture).await.unwrap_err();
    assert_eq!((error.code.as_str(), error.reason.as_str()), ("unavailable", "CUTOUT_UNAVAILABLE"));
    assert!(started.elapsed() < std::time::Duration::from_secs(10), "nobody waited for the timeout");
    assert_eq!(cut_out(&h, Some(&alice), b"no picture".to_vec()).await.unwrap_err().reason, "IMAGE_INVALID");
}
