import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { QuestionnaireChoice } from "@/components/ui/questionnaire";
import { cn } from "@/lib/utils";

export const letter = (i: number) => String.fromCharCode(65 + i);

/** One option of a question, with its letter; the picked one pops out. */
export function QuizChoice({
  index,
  option,
  checked,
  disabled,
  isCorrect,
  onChange,
}: {
  index: number;
  option: string;
  checked: boolean;
  disabled?: boolean;
  /** Undefined until it is answered. */
  isCorrect?: boolean;
  onChange: () => void;
}) {
  const t = useTranslations("exercises");
  const isRight = isCorrect === true;
  const isWrong = isCorrect === false;
  return (
    <QuestionnaireChoice
      value={String(index)}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      className={cn(
        "min-h-14 gap-0 rounded-none border-foreground bg-background p-0 shadow-none transition-[box-shadow,transform,background-color] duration-200 ease-out hover:bg-orange-50 data-checked:border-foreground data-checked:bg-background motion-reduce:transition-none dark:bg-background dark:hover:bg-orange-400/15 dark:data-checked:bg-background",
        // The letter in front stands for both.
        "[&>[data-slot=questionnaire-choice-indicator]]:hidden [&>[data-slot=questionnaire-choice-shortcut]]:hidden!",
        checked &&
          "shadow-pop-bl-static [--shadow-pop-color:var(--color-orange-400)]",
        isCorrect !== undefined &&
          "hover:bg-background dark:hover:bg-background",
        isRight && "[--shadow-pop-color:var(--color-emerald-400)]",
        isWrong && "[--shadow-pop-color:var(--destructive)]",
      )}
    >
      <span className="flex min-h-14 items-stretch">
        <span
          aria-hidden
          className={cn(
            "grid w-12 shrink-0 place-items-center border-r border-foreground font-pixel text-xl",
            checked && "bg-orange-400 text-dark",
            isRight && "bg-emerald-400 text-dark",
            isWrong && "bg-destructive text-light",
          )}
        >
          {isRight ? (
            <Check className="size-5" />
          ) : isWrong ? (
            <X className="size-5" />
          ) : (
            letter(index)
          )}
        </span>
        <span
          className={cn(
            "self-center px-4 py-3 text-base leading-snug",
            isRight && "font-bold",
            isWrong && "line-through decoration-1",
          )}
        >
          {option}
        </span>
        {isWrong && <span className="sr-only">({t("tried")})</span>}
      </span>
    </QuestionnaireChoice>
  );
}
