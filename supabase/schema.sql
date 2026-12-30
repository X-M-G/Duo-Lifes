-- 1. 动作库表 (exercises)
-- user_id 为 NULL 表示系统预设的公共动作；有值表示个人自定义动作
CREATE TABLE IF NOT EXISTS public.exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '力量', -- 如：力量 / 有氧 / 拉伸 / 核心
  unit_type TEXT NOT NULL DEFAULT 'reps', -- reps(次数) | duration(时长) | distance(距离)
  default_unit TEXT NOT NULL DEFAULT '次',
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. 运动记录表 (workout_logs)
CREATE TABLE IF NOT EXISTS public.workout_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  exercise_id UUID REFERENCES public.exercises(id) ON DELETE RESTRICT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  sets INTEGER NOT NULL DEFAULT 1,
  value NUMERIC NOT NULL,
  weight NUMERIC DEFAULT 0,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 常用查询索引
CREATE INDEX IF NOT EXISTS idx_workout_logs_date ON public.workout_logs(date);
CREATE INDEX IF NOT EXISTS idx_workout_logs_user_date ON public.workout_logs(user_id, date);

-- 3. 开启行级安全策略 (RLS)
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_logs ENABLE ROW LEVEL SECURITY;

-- exercises 权限：已登录用户可查看所有动作；仅可增删改自己的自定义动作
CREATE POLICY "Authenticated users can view all exercises"
  ON public.exercises FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own exercises"
  ON public.exercises FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own exercises"
  ON public.exercises FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own exercises"
  ON public.exercises FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- workout_logs 权限：已登录用户可查看双方的记录；仅可增删改自己的记录
CREATE POLICY "Authenticated users can view all logs"
  ON public.workout_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own logs"
  ON public.workout_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own logs"
  ON public.workout_logs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own logs"
  ON public.workout_logs FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. 开启 Realtime 实时推送
ALTER PUBLICATION supabase_realtime ADD TABLE public.workout_logs;

-- 5. 插入初始预设动作
INSERT INTO public.exercises (user_id, name, category, unit_type, default_unit) VALUES
  (NULL, '俯卧撑', '力量', 'reps', '次'),
  (NULL, '深蹲', '力量', 'reps', '次'),
  (NULL, '引体向上', '力量', 'reps', '次'),
  (NULL, '平板支撑', '核心', 'duration', '秒'),
  (NULL, '跑步', '有氧', 'distance', '公里'),
  (NULL, '跳绳', '有氧', 'reps', '次'),
  (NULL, '拉伸放松', '拉伸', 'duration', '分钟');
