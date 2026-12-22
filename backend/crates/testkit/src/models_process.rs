//! A stand-in for `tokuly models`, the process that runs the models.
use tokuly_core::{
    keys::Keys,
    model_calls::{ModelCalls, ModelService},
};

/// A models process with a runtime of its own, so that it can be killed: its
/// connections end with it, as they do when a real process dies.
pub struct ModelsProcess {
    /// What `TOKULY_MODELS_URL` is for the app that asks it.
    pub url: String,
    listener: Option<std::net::TcpListener>,
    runtime: Option<tokio::runtime::Runtime>,
}

impl ModelsProcess {
    /// Takes an address; nobody answers there until [`Self::serve`].
    pub fn reserve() -> Self {
        let listener = std::net::TcpListener::bind("127.0.0.1:0").expect("a free port");
        listener.set_nonblocking(true).expect("a listener for tokio");
        let url = format!("http://{}", listener.local_addr().expect("its address"));
        Self { url, listener: Some(listener), runtime: None }
    }

    /// Starts it with `model` as the only model it serves. `keys` are those of
    /// the app that asks (`app.core.keys`).
    pub fn serve<S: ModelService>(&mut self, keys: Keys, model: S) {
        let listener = self.listener.take().expect("started once");
        let runtime = tokio::runtime::Builder::new_multi_thread()
            .worker_threads(1)
            .enable_all()
            .build()
            .expect("a runtime for the models process");
        let inside = runtime.enter();
        let models = ModelCalls::new("", keys).expect("the models");
        models.register(model);
        models.start_here();
        let listener = tokio::net::TcpListener::from_std(listener).expect("the listener");
        let router = models.router();
        runtime.spawn(async move { axum::serve(listener, router).await });
        drop(inside);
        self.runtime = Some(runtime);
    }

    /// Ends it at once, whatever it is doing.
    pub fn kill(&mut self) {
        if let Some(runtime) = self.runtime.take() {
            runtime.shutdown_background();
        }
    }
}

impl Drop for ModelsProcess {
    fn drop(&mut self) {
        self.kill();
    }
}
