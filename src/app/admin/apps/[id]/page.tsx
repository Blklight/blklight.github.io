"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import { useAdminApps, useUpdatePlatformApp } from "@/features/admin/queries";
import {
  type UpdatePlatformAppFormData,
  updatePlatformAppSchema,
} from "@/types/form.schemas";
import { AppInvites } from "./app-invites";

export default function AdminAppDetailPage() {
  const t = useTranslations("admin");
  const params = useParams<{ id: string }>();
  const id = params.id;

  const {
    data: apps,
    isPending: appsPending,
    isError: appsError,
    refetch: refetchApps,
  } = useAdminApps();
  const updateApp = useUpdatePlatformApp();

  const app = apps?.find((a) => a.id === id);

  const editForm = useForm<UpdatePlatformAppFormData>({
    resolver: zodResolver(updatePlatformAppSchema),
    defaultValues: {
      name: "",
      description: "",
      accessMode: "open",
      iconUrl: "",
      tagline: "",
      category: "",
      isActive: true,
    },
  });

  // Populate form when app data loads
  if (
    app &&
    Object.keys(editForm.getValues()).every(
      (k) => !editForm.getValues()[k as keyof UpdatePlatformAppFormData],
    )
  ) {
    editForm.reset({
      name: app.name,
      description: app.description ?? "",
      accessMode: app.accessMode,
      iconUrl: app.iconUrl ?? "",
      tagline: app.tagline ?? "",
      category: app.category ?? "",
      isActive: app.isActive,
    });
  }

  const onEditSubmit = editForm.handleSubmit(async (values) => {
    const payload: UpdatePlatformAppFormData = {
      name: values.name,
      description: values.description,
      accessMode: values.accessMode,
      iconUrl: values.iconUrl,
      tagline: values.tagline,
      category: values.category,
      isActive: values.isActive,
    };
    await updateApp.mutateAsync({ id: id as string, body: payload });
    editForm.reset(payload);
  });

  if (appsPending) {
    return (
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative p-5 z-0">
        <TextureOverlay texture={"grid"} className="mix-blend-overlay" />
        <div className="text-xs uppercase tracking-widest text-muted-foreground animate-pulse">
          {t("loadingApp")}
        </div>
      </section>
    );
  }

  if (appsError || !app) {
    return (
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative p-5 z-0">
        <TextureOverlay texture={"grid"} className="mix-blend-overlay" />
        <div className="border hairline p-8 max-w-md">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-6">
            {t("appError")}
          </p>
          <button
            type="button"
            onClick={() => refetchApps()}
            className="text-xs uppercase tracking-widest border hairline px-4 py-2 hover:bg-ink hover:text-background transition-colors"
          >
            {t("retry")}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative p-5 z-0">
      <TextureOverlay texture={"grid"} className="mix-blend-overlay" />

      <div className="text-[10px] md:text-xs uppercase tracking-[0.3em] text-muted-foreground mb-8">
        {t("crumbAppDetail")}
      </div>

      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight uppercase leading-[0.95]">
          {app.name}
          <span className="inline-block border-b-2 border-ink pb-1">.</span>
        </h1>
        <Badge
          variant={app.accessMode === "beta" ? "default" : "outline"}
          className="rounded-none border hairline"
        >
          {app.accessMode}
        </Badge>
        <Badge
          variant={app.isActive ? "default" : "destructive"}
          className="rounded-none border hairline"
        >
          {app.isActive ? t("activeOne") : t("inactiveOne")}
        </Badge>
      </div>

      {/* form de edição */}
      <Card className="rounded-none border hairline shadow-none bg-transparent mb-8 max-w-3xl">
        <CardHeader>
          <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">
            {t("editApp")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...editForm}>
            <form onSubmit={onEditSubmit} className="grid gap-4">
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">
                      {t("name")}
                    </FormLabel>
                    <FormControl
                      render={
                        <Input
                          {...field}
                          className="rounded-none border hairline bg-transparent"
                        />
                      }
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">
                      {t("description")}
                    </FormLabel>
                    <FormControl
                      render={
                        <Input
                          {...field}
                          className="rounded-none border hairline bg-transparent"
                        />
                      }
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="accessMode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">
                      {t("accessMode")}
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl
                        render={
                          <SelectTrigger className="rounded-none border hairline" />
                        }
                      >
                        <SelectValue placeholder={t("select")} />
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="open">open</SelectItem>
                        <SelectItem value="beta">beta</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="iconUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">
                      {t("iconUrl")}
                    </FormLabel>
                    <FormControl
                      render={
                        <Input
                          {...field}
                          className="rounded-none border hairline bg-transparent"
                        />
                      }
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="tagline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">
                      tagline
                    </FormLabel>
                    <FormControl
                      render={
                        <Input
                          {...field}
                          className="rounded-none border hairline bg-transparent"
                        />
                      }
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">
                      {t("categoryFree")}
                    </FormLabel>
                    <FormControl
                      render={
                        <Input
                          {...field}
                          className="rounded-none border hairline bg-transparent"
                        />
                      }
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-3">
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground flex-1">
                      {t("activeOne")}
                    </FormLabel>
                    <FormControl
                      render={
                        <Switch
                          checked={field.value}
                          onCheckedChange={(checked) => field.onChange(checked)}
                          disabled={updateApp.isPending}
                        />
                      }
                    />
                  </FormItem>
                )}
              />
              <div className="flex justify-end gap-2 pt-4 border-t hairline">
                <Button
                  type="submit"
                  disabled={updateApp.isPending}
                  className="rounded-none border hairline"
                >
                  {updateApp.isPending ? t("saving") : t("save")}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {app.accessMode === "beta" && <AppInvites appId={id} />}
    </section>
  );
}
