import type { CasePackage } from '../../../types/case';
import { case001Evidences } from './evidences';
import { case001Meta } from './meta';
import { case001Persons } from './persons';
import { case001Solution } from './solution';
import { case001Timeline } from './timeline';

export const case001Package: CasePackage = {
  meta: case001Meta,
  evidences: case001Evidences,
  persons: case001Persons,
  timeline: case001Timeline,
  solution: case001Solution,
};
