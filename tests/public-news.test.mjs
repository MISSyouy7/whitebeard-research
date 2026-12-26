import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchPublicNews, normalizeNews, preferNews, PUBLIC_NEWS_URL } from '../lib/public-news.mjs';
const now = new Date('2026-12-26T07:10:00Z');
const fixture = (showTime='2026-12-26 15:05:00') => ({data:{fastNewsList:[{code:'123',title:'<b>测试快讯</b>',summary:'测试摘要',showTime,shareUrl:'https://finance.eastmoney.com/a/123.html'}]}});
test('public browser feed uses anonymous read, real publication times, and same normalization', async () => {
  const news = await fetchPublicNews({now, fetcher: async (url, options) => {
    assert.equal(url,PUBLIC_NEWS_URL);assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');
    return Response.json(fixture());
  }});
  assert.equal(news.fetchedAt,now.toISOString());assert.equal(news.latestAt,'2026-12-26T07:05:00.000Z');assert.equal(news.items[0].title,'测试快讯');
});
test('network error, timeout, old cache, malformed and future headlines cannot replace snapshots', async () => {
  for (const response of [()=>{throw Error('offline')},()=>Response.json(fixture('2026-12-24 12:00:00')),()=>Response.json(fixture('2026-12-27 12:00:00')),()=>Response.json({}),()=>new Response('',{status:503})]){
    await assert.rejects(fetchPublicNews({now,fetcher:async()=>response()}));
  }
  await assert.rejects(fetchPublicNews({now,timeoutMs:3,fetcher:()=>new Promise(()=>{})}),{name:'TimeoutError'});
});
test('newer publication wins, acquisition time never masquerades as publication', () => {
  const recent=normalizeNews(fixture(),now), old=normalizeNews(fixture('2026-12-26 14:00:00'),new Date(+now+60000));
  assert.equal(preferNews(recent,old),recent);
  assert.equal(preferNews(old,recent),recent);
  assert.equal(preferNews(recent,undefined),recent);
});
