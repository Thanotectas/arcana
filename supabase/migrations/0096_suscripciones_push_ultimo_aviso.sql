-- Aviso diario a la hora local de cada persona: se marca el día (en su zona) en que ya se envió, para no repetirlo.
alter table public.suscripciones_push add column if not exists ultimo_aviso date;
