export type LouizaAct =
  | 'idle'
  | 'act1_hero'
  | 'act2_userAction'
  | 'act3_deepening'
  | 'act4_solution'
  | 'act5a_showMore'
  | 'act5b_seeValue'
  | 'act6_close';

export type ChallengeKey = 'manual' | 'visibility' | 'compliance' | 'revenue';

export interface LouizaState {
  act: LouizaAct;
  visible: boolean;
  message: string;
  showOptions: boolean;
  footsteps: boolean;
  challengeKey?: ChallengeKey;
}
