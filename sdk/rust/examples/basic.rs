use serde_json::json;
use tokuly_sdk::Client;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = Client::builder()
        .base_url(std::env::var("TOKULY_BASE_URL").unwrap_or_else(|_| "http://127.0.0.1:8080".into()))
        .access_token(std::env::var("TOKULY_ACCESS_TOKEN").unwrap_or_default())
        .client_name("rust-example")
        .build()?;

    let capabilities = client
        .identity_v1()
        .auth_service()
        .get_auth_capabilities(json!({}))
        .await?;
    println!("{capabilities}");
    Ok(())
}
