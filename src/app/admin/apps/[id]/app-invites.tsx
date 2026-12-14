"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useLayoutEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAppInvites, useCreateAppInvite } from "@/features/admin/queries";
import {
  type CreateAppInviteFormData,
  createAppInviteSchema,
} from "@/types/form.schemas";

/** Invites of a beta app: who was invited, their answer, and a dialog to invite by profile id. */
export function AppInvites({ appId }: { appId: string }) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const {
    data: invites,
    isPending: invitesPending,
    refetch: refetchInvites,
  } = useAppInvites(appId);
  const createInvite = useCreateAppInvite();
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  // Activity (cacheComponents) hides the page instead of unmounting it: close on hide.
  useLayoutEffect(() => {
    return () => {
      setInviteDialogOpen(false);
    };
  }, []);

  const inviteForm = useForm<CreateAppInviteFormData>({
    resolver: zodResolver(createAppInviteSchema),
    defaultValues: { profileId: "" },
  });

  const onInviteSubmit = inviteForm.handleSubmit(async (values) => {
    await createInvite.mutateAsync({
      appId,
      body: { profileId: values.profileId },
    });
    setInviteDialogOpen(false);
    inviteForm.reset();
    refetchInvites();
  });

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold uppercase tracking-tight">Convites</h2>
        <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
          <DialogTrigger
            render={
              <Button
                variant="default"
                className="rounded-none border hairline"
                size="sm"
              />
            }
          >
            {t("invite")}
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-none border hairline shadow-none bg-transparent">
            <DialogHeader>
              <DialogTitle className="text-xs uppercase tracking-widest text-muted-foreground">
                {t("createInvite")}
              </DialogTitle>
              <DialogDescription className="text-xs uppercase tracking-widest text-muted-foreground">
                {t("inviteHint")}
              </DialogDescription>
            </DialogHeader>
            <Form {...inviteForm}>
              <form onSubmit={onInviteSubmit} className="grid gap-4 py-4">
                <FormField
                  control={inviteForm.control}
                  name="profileId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">
                        profile id
                      </FormLabel>
                      <FormControl
                        render={
                          <Input
                            {...field}
                            placeholder="profile_abc123"
                            className="rounded-none border hairline bg-transparent"
                          />
                        }
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="rounded-none border hairline"
                    onClick={() => setInviteDialogOpen(false)}
                  >
                    {t("cancelLower")}
                  </Button>
                  <Button
                    type="submit"
                    disabled={createInvite.isPending}
                    className="rounded-none border hairline"
                  >
                    {createInvite.isPending ? t("creating") : t("invite")}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {invitesPending && (
        <div className="text-xs uppercase tracking-widest text-muted-foreground animate-pulse">
          {t("loadingInvites")}
        </div>
      )}

      {invites && invites.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("colUser")}</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>{t("colCreated")}</TableHead>
              <TableHead>{t("colDecided")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invites.map((invite) => (
              <TableRow key={invite.id}>
                <TableCell>
                  <div className="font-bold">{invite.username}</div>
                  <div className="text-xs text-muted-foreground">
                    {invite.displayName ?? "—"}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      invite.status === "accepted"
                        ? "default"
                        : invite.status === "rejected"
                          ? "destructive"
                          : "outline"
                    }
                    className="rounded-none border hairline"
                  >
                    {invite.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {new Date(invite.createdAt).toLocaleDateString(locale)}
                </TableCell>
                <TableCell>
                  {invite.decidedAt
                    ? new Date(invite.decidedAt).toLocaleDateString(locale)
                    : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {invites && invites.length === 0 && !invitesPending && (
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          {t("noInvites")}
        </div>
      )}
    </>
  );
}
