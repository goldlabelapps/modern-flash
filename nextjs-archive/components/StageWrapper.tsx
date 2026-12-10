'use client';

import { InteractiveStage, type InteractiveStageProps } from './InteractiveStage';

export function StageWrapper(props: InteractiveStageProps) {
  return <InteractiveStage {...props} />;
}
