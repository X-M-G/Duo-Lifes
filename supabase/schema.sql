-- Duo Lifes 免登录双人实时同步表
CREATE TABLE IF NOT EXISTS public.duo_data (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 开启行级安全策略并允许匿名读写（免登录双人私人空间）
ALTER TABLE public.duo_data ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anon full access to duo_data" ON public.duo_data;
CREATE POLICY "Allow anon full access to duo_data"
  ON public.duo_data
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- 开启 Realtime 实时推送
ALTER PUBLICATION supabase_realtime ADD TABLE public.duo_data;
