const assert = require('node:assert/strict')
const fs = require('node:fs')
const { PGlite } = require('@electric-sql/pglite')

const order = '78e5158d-4c65-487b-b980-18b0417e39d5'
async function main() {
  const db = new PGlite()
  try {
    await db.exec('create role anon; create role authenticated; create role service_role;')
    await db.exec(fs.readFileSync(require('node:path').join(__dirname, '001-intake-review-only.sql'), 'utf8'))
    await db.query("insert into lisiaro_payment_pilot.attempt(order_id,session_id,payment_intent_id,expected_minor,currency) values($1,'cs_test_Fixture','pi_Fixture',1350,'eur')", [order])
    const sql = 'select public.lisiaro_pilot_ingest_test($1,$2,$3,$4,$5,$6,$7) as outcome'
    const args = (event, state, minor = 1350) => [event, order, 'cs_test_Fixture', 'pi_Fixture', minor, 'eur', state]
    const call = async (...input) => (await db.query(sql, args(...input))).rows[0].outcome
    for (const role of ['anon', 'authenticated']) {
      await db.exec('set role ' + role)
      await assert.rejects(call('evt_Cannot', 'paid'), /permission denied/)
      await assert.rejects(db.exec('select * from lisiaro_payment_pilot.attempt'), /permission denied/)
      await db.exec('reset role')
    }
    await db.exec('set role service_role')
    await assert.rejects(db.exec('select * from lisiaro_payment_pilot.attempt'), /permission denied/)
    assert.equal(await call('evt_Pending', 'pending'), 'recorded')
    await assert.rejects(call('evt_Paid', 'paid', 1), /attempt mismatch/)
    await assert.rejects(db.query(sql, ['evt_Unknown','685436a4-bbe3-4f4a-af09-23314cbb05b3','cs_test_Other','pi_Other',1350,'eur','paid']), /no rows/)
    assert.equal(await call('evt_Paid', 'paid'), 'recorded')
    assert.equal(await call('evt_Paid', 'paid'), 'duplicate')
    await assert.rejects(call('evt_Paid', 'failed'), /event mismatch/)
    assert.equal(await call('evt_AnotherPaid', 'paid'), 'recorded')
    assert.equal(await call('evt_LateFail', 'failed'), 'recorded')
    await db.exec('reset role')
    assert.equal((await db.query('select state from lisiaro_payment_pilot.attempt')).rows[0].state, 'paid')
    assert.equal((await db.query('select * from lisiaro_payment_pilot.review_queue')).rows.length, 1)
    assert.equal((await db.query('select * from lisiaro_payment_pilot.event')).rows.length, 4)
    const newOrder = 'b1b8edbe-3521-4ad7-89dc-c9ab7bf52b71'
    await db.exec('set role service_role')
    const prepare = async () => (await db.query('select public.lisiaro_pilot_prepare_test($1,true) as value', [newOrder])).rows[0].value
    const a = await prepare()
    assert.equal(a.session, null)
    assert.equal(a.minor, 1350)
    assert.deepEqual(await prepare(), a)
    const bind = 'select public.lisiaro_pilot_bind_test($1,$2) as outcome'
    await db.query(bind, [newOrder,'cs_test_New'])
    await db.query(bind, [newOrder,'cs_test_New'])
    await assert.rejects(db.query(bind, [newOrder,'cs_test_Other']), /session mismatch/)
    await assert.rejects(db.query(sql, ['evt_WrongSession',newOrder,'cs_test_Other','pi_New',1350,'eur','paid']), /attempt mismatch/)
    const reconcile = 'select public.lisiaro_pilot_reconcile_test($1,$2,$3,$4,$5) as outcome'
    await assert.rejects(db.query(reconcile,[newOrder,'cs_test_New','pi_New',1200,'eur']), /reconciliation mismatch/)
    await db.query(reconcile,[newOrder,'cs_test_New','pi_New',1350,'eur'])
    await db.query(reconcile,[newOrder,'cs_test_New','pi_New',1350,'eur'])
    await db.query(sql, ['evt_AfterRead',newOrder,'cs_test_New','pi_New',1350,'eur','paid'])
    await assert.rejects(db.query(sql, ['evt_WrongIntent',newOrder,'cs_test_New','pi_Other',1350,'eur','paid']), /attempt mismatch/)
    await db.exec('reset role')
    assert.equal((await db.query('select * from lisiaro_payment_pilot.review_queue')).rows.length, 2)
    const webhookOrder = '1601f6c2-d7c2-49e1-9c71-01670f35a624'
    await db.exec('set role service_role')
    await db.query('select public.lisiaro_pilot_prepare_test($1,true)', [webhookOrder])
    const paid = ['evt_FastNotify',webhookOrder,'cs_test_Fast','pi_Fast',1350,'eur','paid']
    await assert.rejects(db.query(sql, paid), /attempt mismatch/)
    await db.query(bind,[webhookOrder,'cs_test_Fast'])
    assert.equal((await db.query(sql, paid)).rows[0].outcome, 'recorded')
    assert.equal((await db.query(sql, paid)).rows[0].outcome, 'duplicate')
    await db.exec('reset role')
    assert.deepEqual((await db.query('select payment_intent_id,state from lisiaro_payment_pilot.attempt where order_id=$1',[webhookOrder])).rows[0],
      {payment_intent_id:'pi_Fast',state:'paid'})
    assert.equal((await db.query('select * from lisiaro_payment_pilot.review_queue')).rows.length, 3)
    console.log('PASS PostgreSQL engine: roles, isolation, unknown/mismatch, duplicate, non-regression, unique review effect')
  } finally { await db.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
