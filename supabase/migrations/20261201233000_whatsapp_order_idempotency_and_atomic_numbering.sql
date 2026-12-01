-- Atomic, idempotent order creation for the WhatsApp attendant.
-- Apply this migration before deploying the application code that calls the RPC.

CREATE SEQUENCE IF NOT EXISTS public.orders_number_seq;

SELECT setval(
  'public.orders_number_seq',
  GREATEST(COALESCE((SELECT MAX(number)::bigint FROM public.orders), 100), 100),
  true
);

ALTER TABLE public.orders
  ALTER COLUMN number SET DEFAULT nextval('public.orders_number_seq');

CREATE UNIQUE INDEX IF NOT EXISTS orders_number_unique_idx
  ON public.orders (number)
  WHERE number IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.whatsapp_order_idempotency (
  provider text NOT NULL,
  provider_message_id text NOT NULL,
  order_id text UNIQUE REFERENCES public.orders(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT whatsapp_order_idempotency_pkey PRIMARY KEY (provider, provider_message_id),
  CONSTRAINT whatsapp_order_idempotency_provider_nonempty CHECK (length(btrim(provider)) > 0),
  CONSTRAINT whatsapp_order_idempotency_message_nonempty CHECK (length(btrim(provider_message_id)) > 0)
);

ALTER TABLE public.whatsapp_order_idempotency ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.whatsapp_order_idempotency FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.whatsapp_order_idempotency TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.orders_number_seq TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.orders TO service_role;

CREATE OR REPLACE FUNCTION public.create_whatsapp_order_once(
  p_provider text,
  p_provider_message_id text,
  p_order jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_provider text := lower(btrim(coalesce(p_provider, '')));
  v_message_id text := btrim(coalesce(p_provider_message_id, ''));
  v_inserted integer;
  v_order public.orders%ROWTYPE;
BEGIN
  IF v_provider = '' OR v_message_id = '' THEN
    RAISE EXCEPTION 'Provider and provider message ID are required'
      USING ERRCODE = '22023';
  END IF;

  IF p_order IS NULL OR jsonb_typeof(p_order) <> 'object' THEN
    RAISE EXCEPTION 'Order payload must be a JSON object'
      USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.whatsapp_order_idempotency (provider, provider_message_id)
  VALUES (v_provider, v_message_id)
  ON CONFLICT (provider, provider_message_id) DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  IF v_inserted = 0 THEN
    SELECT o.*
      INTO v_order
      FROM public.whatsapp_order_idempotency AS i
      JOIN public.orders AS o ON o.id = i.order_id
     WHERE i.provider = v_provider
       AND i.provider_message_id = v_message_id;

    IF FOUND THEN
      RETURN jsonb_build_object('order', to_jsonb(v_order), 'duplicate', true);
    END IF;

    RAISE EXCEPTION 'This confirmation is already being processed; retry shortly'
      USING ERRCODE = '55P03';
  END IF;

  INSERT INTO public.orders (
    restaurant_id,
    channel,
    traffic_source,
    status,
    customer_name,
    phone,
    placed_at,
    items,
    delivery_fee,
    total,
    payment_method,
    payment_status,
    change_for,
    address,
    note
  )
  VALUES (
    coalesce(p_order->>'restaurant_id', ''),
    coalesce(nullif(p_order->>'channel', ''), 'whatsapp'),
    coalesce(nullif(p_order->>'traffic_source', ''), 'whatsapp_vick'),
    coalesce(nullif(p_order->>'status', ''), 'novo'),
    coalesce(nullif(p_order->>'customer_name', ''), 'Cliente WhatsApp'),
    coalesce(p_order->>'phone', ''),
    coalesce(nullif(p_order->>'placed_at', '')::timestamptz, now()),
    coalesce(p_order->'items', '[]'::jsonb),
    coalesce(nullif(p_order->>'delivery_fee', '')::numeric, 0),
    coalesce(nullif(p_order->>'total', '')::numeric, 0),
    coalesce(p_order->>'payment_method', ''),
    coalesce(p_order->>'payment_status', 'pendente'),
    coalesce(nullif(p_order->>'change_for', '')::numeric, 0),
    coalesce(p_order->'address', '{}'::jsonb),
    coalesce(p_order->>'note', '')
  )
  RETURNING * INTO v_order;

  UPDATE public.whatsapp_order_idempotency
     SET order_id = v_order.id
   WHERE provider = v_provider
     AND provider_message_id = v_message_id;

  RETURN jsonb_build_object('order', to_jsonb(v_order), 'duplicate', false);
END;
$function$;

REVOKE ALL ON FUNCTION public.create_whatsapp_order_once(text, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_whatsapp_order_once(text, text, jsonb) TO service_role;
