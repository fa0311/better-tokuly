# frozen_string_literal: true

require_relative "lib/tokuly/version"

Gem::Specification.new do |spec|
  spec.name = "tokuly"
  spec.version = Tokuly::VERSION
  spec.summary = "Tokuly API client (Connect RPC, unary JSON over HTTP)"
  spec.description = "A small, dependency-free Ruby client for the Tokuly API."
  spec.authors = ["Tokuly"]
  spec.license = "MIT"
  spec.homepage = "https://github.com/fa0311/better-tokuly"
  spec.required_ruby_version = ">= 3.0"

  spec.files = Dir["lib/**/*.rb"] + %w[README.md TESTS.md]
  spec.require_paths = ["lib"]

  spec.metadata = {
    "source_code_uri" => "https://github.com/fa0311/better-tokuly"
  }
end
