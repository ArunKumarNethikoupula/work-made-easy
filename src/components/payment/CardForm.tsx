'use client';

export interface CardState {
  number: string;
  expiry: string;
  cvv: string;
  name: string;
}

interface Props {
  card: CardState;
  onChange: (card: CardState) => void;
  errors: Record<string, string>;
  heading?: string;
}

export function CardForm({ card, onChange, errors, heading = 'Card details' }: Props) {
  const set = (key: keyof CardState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...card, [key]: e.target.value });

  const inputCls =
    'surface w-full rounded-lg px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue';
  const errCls = 'mt-1 text-xs text-brand-teal';

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">{heading}</h3>
      <p className="text-muted text-xs">Demo only — use any test card (e.g. 4242 4242 4242 4242). No real charge is made.</p>

      <div>
        <label htmlFor="card-number" className="mb-1 block text-sm font-medium">Card number</label>
        <input
          id="card-number"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
          value={card.number}
          onChange={set('number')}
          className={inputCls}
          aria-invalid={Boolean(errors['card.number'])}
        />
        {errors['card.number'] && <p className={errCls}>{errors['card.number']}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="card-expiry" className="mb-1 block text-sm font-medium">Expiry (MM/YY)</label>
          <input
            id="card-expiry"
            autoComplete="cc-exp"
            placeholder="12/29"
            value={card.expiry}
            onChange={set('expiry')}
            className={inputCls}
            aria-invalid={Boolean(errors['card.expiry'])}
          />
          {errors['card.expiry'] && <p className={errCls}>{errors['card.expiry']}</p>}
        </div>
        <div>
          <label htmlFor="card-cvv" className="mb-1 block text-sm font-medium">CVV</label>
          <input
            id="card-cvv"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="123"
            value={card.cvv}
            onChange={set('cvv')}
            className={inputCls}
            aria-invalid={Boolean(errors['card.cvv'])}
          />
          {errors['card.cvv'] && <p className={errCls}>{errors['card.cvv']}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="card-name" className="mb-1 block text-sm font-medium">Name on card</label>
        <input
          id="card-name"
          autoComplete="cc-name"
          value={card.name}
          onChange={set('name')}
          className={inputCls}
          aria-invalid={Boolean(errors['card.name'])}
        />
        {errors['card.name'] && <p className={errCls}>{errors['card.name']}</p>}
      </div>
    </div>
  );
}

export default CardForm;
