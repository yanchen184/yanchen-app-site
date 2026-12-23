// Cost model for one live event, using measured per-user egress from results.json.
// Run: node cost.mjs            (writes cost.json next to this file)
import { readFileSync, writeFileSync } from 'node:fs';

const PRICES = {
  checkedAt: '2026-12-24',
  aws: {
    source: 'AWS Price List API: AWSDataTransfer (publication 2026-12-16T20:12:15Z), AmazonEC2 ap-northeast-2 Linux on-demand (2026-12-22T21:49:50Z)',
    egressTiersGB: [[10240, 0.126], [40960, 0.122], [102400, 0.117], [1e9, 0.108]],
    c7gXlargePerHour: 0.1632,
  },
  cloudflareDO: {
    source: 'https://developers.cloudflare.com/durable-objects/platform/pricing/',
    includedRequestsPerMonth: 1_000_000,
    perMillionRequests: 0.15,
    incomingWsMessagesPerRequest: 20,
    includedGBsPerMonth: 400_000,
    perMillionGBs: 12.5,
    gbPerObject: 0.128,
    workersPaidMinimumPerMonth: 5,
  },
};

const SCENARIO = { users: 5000, hours: 2, eventsPerMonth: 30, moveHz: 4, roomCap: 100, usersPerProcess: 1250 };

const results = JSON.parse(readFileSync(new URL('./results.json', import.meta.url))).results;
const perUser = (strategy) => results.find((r) => r.strategy === strategy && r.users === 2000).clientMBpsPerUser;

function aws(mbPerUserPerSec, events) {
  const secs = SCENARIO.hours * 3600;
  const egressGB = (SCENARIO.users * mbPerUserPerSec * secs * events) / 1000;
  const servers = Math.ceil(SCENARIO.users / SCENARIO.usersPerProcess / 4);
  const compute = servers * SCENARIO.hours * events * PRICES.aws.c7gXlargePerHour;
  const egress = tieredEgress(egressGB);
  return { egressGB: round(egressGB), egressUSD: round(egress), servers, computeUSD: round(compute), totalUSD: round(egress + compute) };
}

function cloudflare(events) {
  const p = PRICES.cloudflareDO;
  const secs = SCENARIO.hours * 3600;
  const rooms = Math.ceil(SCENARIO.users / SCENARIO.roomCap);
  const incoming = SCENARIO.users * SCENARIO.moveHz * secs * events;
  const requests = incoming / p.incomingWsMessagesPerRequest + SCENARIO.users * events;
  const gbs = rooms * secs * events * p.gbPerObject;
  const reqUSD = (Math.max(0, requests - p.includedRequestsPerMonth) / 1e6) * p.perMillionRequests;
  const durUSD = (Math.max(0, gbs - p.includedGBsPerMonth) / 1e6) * p.perMillionGBs;
  return {
    rooms, billedRequests: Math.round(requests), gbSeconds: Math.round(gbs),
    requestsUSD: round(reqUSD), durationUSD: round(durUSD),
    totalUSD: round(p.workersPaidMinimumPerMonth + reqUSD + durUSD),
  };
}

function tieredEgress(gb) {
  let left = gb;
  let usd = 0;
  for (const [size, price] of PRICES.aws.egressTiersGB) {
    const used = Math.min(left, size);
    usd += used * price;
    left -= used;
    if (left <= 0) break;
  }
  return usd;
}

const round = (x) => Math.round(x * 100) / 100;

const out = { prices: PRICES, scenario: SCENARIO, oneEvent: {}, month: {} };
for (const [label, events] of [['oneEvent', 1], ['month', SCENARIO.eventsPerMonth]]) {
  out[label] = {
    aws_rooms100: aws(perUser('rooms100-4proc'), events),
    aws_aoiUniform: aws(perUser('aoi-uniform'), events),
    aws_aoiHotspot: aws(perUser('aoi-hotspot'), events),
    aws_singleRoom: aws(perUser('single-room'), events),
    cloudflareDO_rooms100: cloudflare(events),
  };
}
writeFileSync(new URL('./cost.json', import.meta.url), JSON.stringify(out, null, 2));
console.log(JSON.stringify({ oneEvent: out.oneEvent, month: out.month }, null, 1));
