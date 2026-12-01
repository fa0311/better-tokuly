#!/usr/bin/env python3
"""Generate GeneratedServices.php from proto/tokuly."""
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[3]
PROTO=ROOT/"proto"/"tokuly"
OUT=ROOT/"sdk"/"php"/"src"/"GeneratedServices.php"
SERVICE_RE=re.compile(r"^\s*service\s+([A-Za-z][A-Za-z0-9_]*)\s*\{")
RPC_RE=re.compile(r"^\s*rpc\s+([A-Za-z][A-Za-z0-9_]*)\s*\(\s*(stream\s+)?([.A-Za-z][.A-Za-z0-9_]*)\s*\)\s*returns\s*\(\s*(stream\s+)?([.A-Za-z][.A-Za-z0-9_]*)\s*\)\s*;")
PACKAGE_RE=re.compile(r"^\s*package\s+([.a-zA-Z0-9_]+)\s*;")
def snake(v):
    v=re.sub(r"(.)([A-Z][a-z]+)",r"\1_\2",v)
    return re.sub(r"([a-z0-9])([A-Z])",r"\1_\2",v).lower()
def camel(v):
    parts=snake(v).split('_')
    return parts[0]+''.join(x[:1].upper()+x[1:] for x in parts[1:])
def parse(path):
    package=''; out=[]; cur=None; depth=0
    for raw in path.read_text().splitlines():
        line=raw.split('//',1)[0]
        pm=PACKAGE_RE.match(line)
        if pm: package=pm.group(1)
        if cur is None:
            sm=SERVICE_RE.match(line)
            if sm:
                cur={'simple':sm.group(1),'name':package+'.'+sm.group(1),'package':package,'methods':[]}
                depth=line.count('{')-line.count('}')
                if depth==0: out.append(cur); cur=None
            continue
        rm=RPC_RE.match(line)
        if rm:
            m,rs,_q,ss,_r=rm.groups(); kind='bidi' if rs and ss else 'client' if rs else 'server' if ss else 'unary'
            cur['methods'].append((camel(m),m,kind))
        depth+=line.count('{')-line.count('}')
        if depth==0: out.append(cur); cur=None
    return out
services=[]
for p in sorted(PROTO.rglob('*.proto')): services += parse(p)
services.sort(key=lambda s:s['name'])
rows=[]
for s in services:
    domain=s['package'].split('.')[1]
    prop=camel(s['simple'])
    methods=','.join("'"+m[0]+"'=>['"+m[1]+"','"+m[2]+"']" for m in sorted(s['methods']))
    rows.append("        '"+domain+'.'+prop+"' => ['service' => '"+s['name']+"', 'methods' => ["+methods+"]],")
content='''<?php

declare(strict_types=1);

namespace Tokuly\\Sdk;

use BadMethodCallException;

/**
 * Generated dynamic wrappers for every service in proto/tokuly.
 * Use as `$client->generated()->identity->v1->authService->checkHandle($request)`.
 */
final class GeneratedServices
{
    /** @var array<string, array{service: string, methods: array<string, array{0: string, 1: string}>}> */
    internal const SPECS = [
'''+"\n".join(rows)+'''
    ];

    public function __construct(private readonly Client $client)
    {
    }

    public function __get(string $domain): GeneratedNamespace
    {
        return new GeneratedNamespace($this->client, [$domain], null);
    }

    /** @internal */
    public static function spec(string $domain, string $serviceProperty): ?array
    {
        return self::SPECS[$domain . '.' . $serviceProperty] ?? null;
    }
}

/** @internal */
final class GeneratedNamespace
{
    /** @param list<string> $path */
    public function __construct(
        private readonly Client $client,
        private readonly array $path,
        private readonly ?array $spec,
    ) {
    }

    public function __get(string $name): self
    {
        if ($this->spec !== null) {
            throw new BadMethodCallException('service objects have no child namespace: ' . $name);
        }
        if (count($this->path) >= 2) {
            $spec = GeneratedServices::spec($this->path[0], $name);
            if ($spec === null) {
                throw new BadMethodCallException('unknown Tokuly service: ' . $this->path[0] . '.' . $name);
            }
            return new self($this->client, [...$this->path, $name], $spec);
        }
        return new self($this->client, [...$this->path, $name], null);
    }

    /** @param list<mixed> $arguments */
    public function __call(string $name, array $arguments): mixed
    {
        if ($this->spec === null) {
            throw new BadMethodCallException('select a generated service before calling an RPC');
        }
        $method = $this->spec['methods'][$name] ?? null;
        if ($method === null) {
            throw new BadMethodCallException('unknown RPC ' . $name . ' for ' . $this->spec['service']);
        }
        [$rpc, $kind] = $method;
        if ($kind === 'unary') {
            return $this->client->call($this->spec['service'], $rpc, $arguments[0] ?? null);
        }
        if ($kind === 'server') {
            $callback = $arguments[1] ?? null;
            if (!is_callable($callback)) {
                throw new BadMethodCallException($name . ' requires a message callback as its second argument');
            }
            $this->client->callStream($this->spec['service'], $rpc, $arguments[0] ?? null, $callback);
            return null;
        }
        throw new BadMethodCallException('client or bidirectional streaming is not supported');
    }
}
'''
# internal const is invalid; use private const and methods inside class can access. generatednamespace needs public spec method.
content=content.replace('    internal const SPECS','    private const SPECS')
OUT.write_text(content)
print(f"wrote {OUT}: {len(services)} services, {sum(len(s['methods']) for s in services)} methods")
