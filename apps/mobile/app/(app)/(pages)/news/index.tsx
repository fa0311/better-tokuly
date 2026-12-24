import { NewsScreen, useNewsParams } from "#/features/news/news-screen";

export default function News() {
  return <NewsScreen params={useNewsParams()} />;
}
