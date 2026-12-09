//! `CutOutSubject` ("背景を消す") without the model: who may call it, what it
//! takes, how often. The model itself is tested where a machine has it
//! (`cutout::tests`, ignored by default).
mod support;

use support::*;
use tokuly_proto::media::*;

fn request(image: Vec<u8>) -> CutOutSubjectRequest {
    CutOutSubjectRequest { image: image.into(), ..Default::default() }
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
