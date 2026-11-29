# ActivityStreams 2.0 test documents

The W3C test corpus for Activity Streams 2.0 parsers, copied unchanged from
[`w3c/activitystreams`](https://github.com/w3c/activitystreams/tree/9d289399768190c9be92b9e75e6158aea12ceef3/test)
at commit `9d289399768190c9be92b9e75e6158aea12ceef3` (its README is
`README.upstream.md`). `fail/` holds the documents known to be bad.
Distributed under the W3C Software License, `LICENSE.md`.

`src/as2.rs` runs them: every document is taken and read, every one in
`fail/` refused. `vocabulary-ex196-jsonld.json` is not JSON (a line break
inside a string, from extracting the spec's example) and is expected to be
refused as such.
