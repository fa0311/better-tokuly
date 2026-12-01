//! Run with: `TOKULY_ACCESS_TOKEN=... cargo run --example basic`
//!
//! Set `TOKULY_BASE_URL` to point at another server (default: http://localhost:8080).

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = tokuly_sdk::Client::builder()
        .base_url(
            std::env::var("TOKULY_BASE_URL").unwrap_or_else(|_| "http://localhost:8080".to_owned()),
        )
        .access_token(std::env::var("TOKULY_ACCESS_TOKEN")?)
        .client_name("rust-example")
        .build()?;

    let capabilities = client.get_auth_capabilities().await?;
    println!("passkeys available: {}", capabilities.passkeys_available);
    Ok(())
}
