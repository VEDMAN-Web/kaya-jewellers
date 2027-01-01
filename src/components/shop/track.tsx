import { Ic, Pic } from '../ui'
import { day, inr, short, STAGES } from '@/lib/words'
import type { Order } from '@/lib/types'

export const stageName = (o: Order) => (o.stage < 0 ? 'Cancelled' : STAGES[o.stage])
export const when = (o: Order) => (o.stage < 0 ? 'Nothing will be sent' : o.stage === 4 ? 'Delivered on ' + day(o.stamps[4]) : 'Reaches you by ' + day(o.eta))
export const chip = (o: Order) => 'st' + (o.stage < 0 ? ' x' : o.stage === 4 ? ' ok' : '')
export const payName = (o: Order) => (o.paid === 'refunded' ? 'Money sent back' : o.pay === 'online' ? 'Paid online' : o.paid === 'paid' ? 'Paid in cash' : 'Cash on delivery')
export const Track = ({ o }: { o: Order }) => <ol className={'trk' + (o.stage < 0 ? ' no' : '')}>{STAGES.map((t, i) => <li key={t} className={i < o.stage || o.stage === 4 ? 'ok' : i === Math.max(0, o.stage) ? 'ok now' : ''}><i><Ic n="tick" /></i><b>{t}</b><span>{o.stamps[i] ? short(o.stamps[i]) : ''}</span></li>)}</ol>
export const Lines = ({ o }: { o: Order }) => <ul className="cit">{o.items.map((i) => <li key={i.code}><span className="ph"><Pic n={i.photo} sizes="52px" /></span><div><b>{i.name}</b><em>Qty {i.qty}</em></div><strong>{inr(i.price * i.qty)}</strong></li>)}</ul>
export const Sums = ({ o }: { o: Order }) => <dl><div><dt>Items</dt><dd>{inr(o.sub)}</dd></div>{o.disc > 0 && <div className="gr1"><dt>Discount</dt><dd>- {inr(o.disc)}</dd></div>}<div><dt>Delivery</dt><dd>{o.ship ? inr(o.ship) : 'Free'}</dd></div><div className="tt"><dt>Total</dt><dd>{inr(o.total)}</dd></div><div><dt>Payment</dt><dd>{payName(o)}</dd></div></dl>
export const Awb = ({ o }: { o: Order }) => (o.awb ? <p className="eta"><Ic n="truck" /><span>{o.courier || 'Courier'} tracking number <b>{o.awb}</b>{/^https:\/\//.test(o.link) && <> <a className="lk dk" href={o.link} target="_blank" rel="noopener noreferrer">Open courier page</a></>}</span></p> : null)
