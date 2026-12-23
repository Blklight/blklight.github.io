import { useQuery } from "@tanstack/react-query";
import { usePassport } from "@/features/assessment/queries";
import { getBookShelf } from "@/features/books/api";
import { getShelf } from "@/features/dossier/api";
import {
  PROFILE_DOCS_PARAMS,
  useAuthorDocuments,
} from "@/features/profile/queries";

/**
 * How many items each profile tab holds, from the same queries the tabs run
 * (same keys, so opening a tab reuses them). Unknown until each one lands.
 */
export function useTabCounts(username: string, experiences?: number) {
  const docs = useAuthorDocuments(username, PROFILE_DOCS_PARAMS);
  const books = useQuery({
    queryKey: ["book-shelf", username],
    queryFn: () => getBookShelf(username),
    retry: false,
  });
  const trails = useQuery({
    queryKey: ["shelf", username],
    queryFn: () => getShelf(username),
    retry: false,
  });
  const passport = usePassport(username);
  return {
    documents: docs.data?.pages[0]?.total,
    books: books.data?.books.length,
    trails: trails.data?.trails.length,
    passport: passport.data?.length,
    experience: experiences,
  };
}
