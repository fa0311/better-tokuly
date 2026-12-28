#!/usr/bin/env node
// Tests of `failed-reads.mjs`: what it reports and what it lets pass.
import { deepEqual } from "node:assert/strict";
import { test } from "node:test";
import { failedReads } from "./failed-reads.mjs";

/** The lines reported of one screen, which may use the hooks of `data.ts`. */
const reported = (body) =>
  failedReads([
    {
      name: "data.ts",
      text: `
        export function useThings() { return useQuery(things); }
        export const useOwn = () => { const query = useThings(); return { ...query, more: 1 }; };
        export function useBoard() {
          const query = useQuery(q);
          const rows = query.data?.rows ?? [];
          return { rows, paging: query };
        }`,
    },
    { name: "screen.tsx", text: `export function Screen() {\n${body}\n}` },
  ]).map((line) => Number(line.split(":")[1]) - 1);

test("a list that says it is empty before it asks whether it was read", () => {
  deepEqual(
    reported(`const query = useInfiniteQuery(things);
      const rows = query.data?.pages ?? [];
      return query.isPending ? <Rows /> : rows.length === 0 ? <EmptyState /> : <List rows={rows} />;`),
    [1],
  );
});

test("what waits for a read, by any hook that gives one, taken apart or not", () => {
  deepEqual(reported("const query = useThings(); return query.isPending ? null : <A />;"), [1]);
  deepEqual(reported("const query = useOwn(); return query.isLoading ? null : <A />;"), [1]);
  deepEqual(
    reported("const { data, isPending } = useQuery(q); return isPending ? null : data;"),
    [1],
  );
  deepEqual(
    reported(`const query = useQuery(q);
      const { data, isPending } = query;
      return isPending ? null : <A of={data} />;`),
    [1],
  );
});

test("a list drawn from a read that nothing asks about", () => {
  deepEqual(
    reported(`const query = useQuery(q);
      const rows = query.data?.rows ?? [];
      return <ul>{rows.map((row) => <li>{row.name}</li>)}</ul>;`),
    [1],
  );
  deepEqual(
    reported("const { data } = useQuery(q); return data?.rows.length === 0 && <None />;"),
    [1],
  );
});

test("a read drawn through `NotRead`, or handed on whole, is answered for", () => {
  deepEqual(
    reported(`const query = useQuery(q);
      if (notRead(query)) return <NotRead query={query} />;
      return query.data.rows.map((row) => <Row row={row} />);`),
    [],
  );
  deepEqual(reported("const query = useQuery(q); return <Rows query={query} />;"), []);
});

test("a hook that gives the rows and the query apart is a read", () => {
  deepEqual(
    reported(`const { data, ...list } = useQuery(q);
      return notRead(list.paging) ? <NotRead query={list.paging} /> : data.map((row) => <Row row={row} />);`),
    [],
  );
  deepEqual(reported("const { rows } = useBoard(); return rows.length === 0 && <None />;"), [1]);
  deepEqual(
    reported(`const board = useBoard();
      if (board.paging.isLoadingError) return <NotRead query={board.paging} />;
      return board.rows.length === 0 && <None />;`),
    [],
  );
  deepEqual(
    reported(`const board = useBoard();
      return board.isPending ? null : <NotRead query={board.paging} />;`),
    [],
  );
  deepEqual(
    reported(`const board = useBoard();
      return board.isPending ? null : <Rows query={board.paging} />;`),
    [1],
  );
});

test("`LoadMore` stands under rows and does not answer for the first read", () => {
  deepEqual(reported("const query = useInfiniteQuery(q); return <LoadMore query={query} />;"), [1]);
});

test("a detail without a state of its own may be missing", () => {
  deepEqual(reported("const query = useQuery(q); return <Badge count={query.data?.count} />;"), []);
});

test("a read that says why it is quiet", () => {
  const read = "const query = useInfiniteQuery(q); return null;";
  deepEqual(reported(`// Unread is quiet: the page is whole without it.\n${read}`), []);
  deepEqual(reported(`// Suggestions.\n// Unread is quiet: they are an extra.\n${read}`), []);
  deepEqual(reported(`// Unread is quiet:\n${read}`), [2]);
});
