import type { Extensions } from "@tiptap/core";
import {
  ARTICLE_INSERT_GROUPS,
  type BlockGroup,
} from "@/components/escrever/editor-blocks";
import { PROJECT_TIPTAP } from "@/components/escrever/project/project-extensions";
import type { DocumentType } from "@/types/api.types";
import { TUTORIAL_EXTENSIONS } from "./exercises-in-text";
import { PollWithView } from "./poll-in-text";

/** What each type's editor has and the others' do not: its nodes, and what "/" and "+" offer. */
export const TIPTAP_BY_TYPE: Partial<
  Record<DocumentType, { extensions: Extensions; groups?: BlockGroup[] }>
> = {
  article: { extensions: [PollWithView], groups: ARTICLE_INSERT_GROUPS },
  tutorial: { extensions: TUTORIAL_EXTENSIONS },
  project: PROJECT_TIPTAP,
};
