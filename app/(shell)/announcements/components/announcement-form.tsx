"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { parseISO } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { getAnnouncementOptionsAction } from "@/app/actions/announcement-actions";
import { useActiveEmployees } from "@/app/(shell)/records/components/use-active-employees";
import { useAuth } from "@/hooks/use-auth";
import { FILE_ACCEPT, PHOTO_ACCEPT } from "@/lib/files";
import { cambodiaDay } from "@/lib/today";
import { FormSelect } from "@/components/form-select";
import { CheckField } from "@/components/shared/form-dialog";
import { DatePicker } from "@/components/shared/date-picker";
import { FileList } from "@/components/shared/file-list";
import { FileUpload } from "@/components/shared/file-upload";
import { MultiSelect } from "@/components/shared/multi-select";
import { TimePicker } from "@/components/shared/time-picker";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Textarea } from "@/components/ui/textarea";

import {
  type Announcement,
  type AnnouncementPayload,
  type AnnouncementType,
  type AnnouncementValues,
  type Audience,
  type HomePlace,
  MAX_ATTACHMENTS,
  announcementTypes,
  audiences,
  canChooseTime,
  canUseTelegram,
  filesProblem,
  formatMoment,
  homePlaces,
  initialValues,
  isBranchLimited,
  publishTime,
  toPayload,
  valuesProblem,
} from "../announcements";
import { toShownFiles } from "./announcement-files";

export type SaveKind = "draft" | "publish" | "save";

interface AnnouncementFormProps {
  record?: Announcement;
  /** The button that was pressed, while it works */
  saving: SaveKind | null;
  onSave: (kind: SaveKind, values: AnnouncementValues, payload: AnnouncementPayload, files: FormData) => void;
}

const toOptions = (labels: Record<string, string | { label: string }>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label: typeof label === "string" ? label : label.label }));

export function AnnouncementForm({ record, saving, onSave }: AnnouncementFormProps) {
  const isLimited = isBranchLimited(useAuth().user);
  const [values, setValues] = useState(() => initialValues(record, isLimited));
  const set = (change: Partial<AnnouncementValues>) => setValues((before) => ({ ...before, ...change }));

  const [photo, setPhoto] = useState<File | null>(null);
  const [isPhotoRemoved, setIsPhotoRemoved] = useState(false);
  const [kept, setKept] = useState(record?.attachments_with_urls ?? []);
  const [added, setAdded] = useState<{ file: File; url: string }[]>([]);
  const [preparing, setPreparing] = useState(0);
  const onPreparing = (isPreparing: boolean) => setPreparing((count) => count + (isPreparing ? 1 : -1));

  const [urls] = useState(() => new Set<string>());
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  const options = useQuery({
    queryKey: ["announcement-options"],
    queryFn: async () => {
      const res = await getAnnouncementOptionsAction();
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
    enabled: values.audience !== "all",
  });
  const { data: active } = useActiveEmployees(values.audience === "employee");

  const oldPhoto = isPhotoRemoved ? null : record?.featured_image_url;
  const oldFileCount = record?.attachments_with_urls.length ?? 0;
  const filesChanged = added.length > 0 || kept.length < oldFileCount;
  const isDraft = !record || record.status === "draft";
  const isTimeOpen = canChooseTime(record);
  const audience = audiences[values.audience];

  const targetOptions = () => {
    const { branches = [], departments = [], employees = [] } = options.data ?? {};
    if (values.audience === "department") return departments.map(({ id, name }) => ({ value: String(id), label: name }));
    if (values.audience === "branch") {
      return branches
        .filter(({ id }) => !isLimited || employees.some((employee) => employee.branch_id === id))
        .map(({ id, name }) => ({ value: String(id), label: name }));
    }
    return employees
      .filter(({ id }) => !active || active.some((employee) => employee.id === id) || values.targets.includes(String(id)))
      .map(({ id, full_name, employee_id }) => ({
        value: String(id),
        label: employee_id ? `${full_name} (${employee_id})` : full_name,
      }));
  };

  const removeFile = (index: number) => {
    if (index < kept.length) return setKept(kept.filter((_, i) => i !== index));
    setAdded(added.filter((_, i) => i !== index - kept.length));
  };

  const addFile = (file: File | null) => {
    if (!file) return;
    const problem = filesProblem(
      [...(photo ? [photo] : []), ...added.map((item) => item.file), file],
      kept.length + added.length + 1
    );
    if (problem) return void toast.error(problem);
    const url = URL.createObjectURL(file);
    urls.add(url);
    setAdded((before) => [...before, { file, url }]);
  };

  const save = (kind: SaveKind) => {
    const asDraft = kind === "draft";
    const newFiles = [...(photo ? [photo] : []), ...added.map((item) => item.file)];
    const problem =
      valuesProblem(values, { record, hasPhoto: Boolean(photo || oldPhoto), asDraft }) ??
      // Older announcements can have more files, which is no reason to refuse another change
      filesProblem(newFiles, added.length ? kept.length + added.length : 0);
    if (problem) return void toast.error(problem);

    // Publishing first saves a draft, so that the question can say how many people will get it
    const payload = toPayload(values, { record, asDraft: kind !== "save" });
    // Files that are not mentioned stay as they are
    if (record?.featured_image_url && isPhotoRemoved && !photo) payload.preexisting_featured_image = "";
    if (oldFileCount > 0 && filesChanged) payload.preexisting_attachments = kept.map((file) => file.path);

    const files = new FormData();
    if (photo) files.append("featured_image", photo);
    added.forEach(({ file }) => files.append("attachments", file));
    onSave(kind, values, payload, files);
  };

  const button = (kind: SaveKind, label: string, isMain: boolean) => (
    <Button variant={isMain ? "default" : "outline"} disabled={Boolean(saving) || preparing > 0} onClick={() => save(kind)}>
      {saving === kind && <Loader2 className="animate-spin" />}
      {label}
    </Button>
  );

  return (
    <div className="space-y-4">
      {/* Fields that are being sent must not change */}
      <fieldset disabled={Boolean(saving)} className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Message</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" maxLength={255} value={values.title} onChange={(e) => set({ title: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="short">Short text</Label>
                <Textarea
                  id="short"
                  rows={2}
                  value={values.short_description}
                  onChange={(e) => set({ short_description: e.target.value })}
                  aria-describedby="short-hint"
                />
                <p id="short-hint" className="text-xs text-muted-foreground">
                  Shown in the phone alert, under the title.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label id="content-label">Full text</Label>
                <RichTextEditor
                  value={values.content}
                  onChange={(content) => set({ content })}
                  aria-labelledby="content-label"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="type">Type</Label>
                <FormSelect
                  id="type"
                  className="sm:w-60"
                  options={toOptions(announcementTypes)}
                  value={values.type}
                  onValueChange={(type) => type && set({ type: type as AnnouncementType })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Files</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-5">
              <div className="space-y-1.5">
                <Label htmlFor="photo">Main photo</Label>
                {oldPhoto ? (
                  <FileList files={[{ url: oldPhoto, name: "Main photo", type: "image/*" }]} onRemove={() => setIsPhotoRemoved(true)} />
                ) : (
                  <FileUpload
                    id="photo"
                    label="Main photo"
                    accept={PHOTO_ACCEPT}
                    value={photo}
                    onChange={setPhoto}
                    onPreparing={onPreparing}
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="files">Photos and PDFs</Label>
                <FileList
                  files={[
                    ...toShownFiles(record).filter(({ url }) => kept.some((file) => file.url === url)),
                    ...added.map(({ file, url }) => ({ url, name: file.name, type: file.type, size: file.size })),
                  ]}
                  onRemove={removeFile}
                />
                {kept.length + added.length < MAX_ATTACHMENTS && (
                  <FileUpload id="files" label="Photos and PDFs" accept={FILE_ACCEPT} value={null} onChange={addFile} onPreparing={onPreparing} />
                )}
                <p className="text-xs text-muted-foreground">{`Up to ${MAX_ATTACHMENTS} files. Add them one by one.`}</p>
                {filesChanged && kept.length > 0 && (
                  <Alert>
                    The files that were already here lose their names when you save. To keep a name, remove that file
                    and add it again.
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Who gets it</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="audience">Send to</Label>
                <FormSelect
                  id="audience"
                  options={toOptions(audiences).filter(
                    // The CRM would send it to a part of these people only
                    ({ value }) => !isLimited || ["branch", "employee", record?.targeting_type].includes(value as Audience)
                  )}
                  value={values.audience}
                  onValueChange={(value) =>
                    value && value !== values.audience && set({ audience: value as Audience, targets: [] })
                  }
                />
              </div>
              {values.audience !== "all" && (
                <div className="space-y-1.5">
                  <Label htmlFor="targets">{audience.label}</Label>
                  {options.error ? (
                    <Alert variant="destructive">{options.error.message}</Alert>
                  ) : (
                    <MultiSelect
                      id="targets"
                      options={targetOptions()}
                      value={values.targets}
                      onChange={(targets) => set({ targets })}
                      placeholder={options.isLoading ? "Loading…" : `Choose ${audience.many}`}
                      searchPlaceholder={`Search ${audience.many}...`}
                      disabled={!options.data}
                    />
                  )}
                </div>
              )}
              {record?.notifications_sent_at && (
                <p className="text-xs text-muted-foreground">
                  People you add see it in the app. To alert them too, save, then use Send to missing people.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>When</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {isTimeOpen ? (
                <div className="space-y-1.5">
                  <Label htmlFor="when">Publish</Label>
                  <FormSelect
                    id="when"
                    options={[
                      { value: "now", label: "Now" },
                      { value: "later", label: "Later" },
                    ]}
                    value={values.when}
                    onValueChange={(when) => when && set({ when: when as "now" | "later" })}
                  />
                </div>
              ) : (
                <p className="text-muted-foreground">Published {formatMoment(publishTime(record!) ?? new Date())}</p>
              )}
              {isTimeOpen && values.when === "later" && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="day">Day</Label>
                    <DatePicker id="day" value={values.day} onChange={(day) => set({ day })} minDate={parseISO(cambodiaDay())} />
                  </div>
                  <div role="group" aria-labelledby="time-label" className="space-y-1.5">
                    <Label id="time-label">Time</Label>
                    <TimePicker value={values.time} onChange={(time) => set({ time })} />
                  </div>
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="last-day">Last day</Label>
                <DatePicker
                  id="last-day"
                  value={values.lastDay}
                  onChange={(lastDay) => set({ lastDay })}
                  minDate={parseISO(cambodiaDay())}
                  placeholder="No last day"
                  allowClear
                />
                <p className="text-xs text-muted-foreground">Employees can see it until the end of this day.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>How</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {record?.notifications_sent_at ? (
                <p className="text-muted-foreground">
                  Sent {formatMoment(record.notifications_sent_at)}. Saving changes doesn&apos;t alert anyone again.
                </p>
              ) : (
                <>
                  <CheckField
                    label="Phone alert"
                    hint="Without it, employees find it in the app."
                    checked={values.alert}
                    onChange={(alert) => set({ alert })}
                  />
                  {canUseTelegram(values) && (
                    <CheckField
                      label="Telegram"
                      hint="Also post it in the Telegram group."
                      checked={values.telegram}
                      onChange={(telegram) => set({ telegram })}
                    />
                  )}
                </>
              )}
              <div className="space-y-1.5 pt-2">
                <Label htmlFor="place">Home screen of the app</Label>
                <FormSelect
                  id="place"
                  options={toOptions(homePlaces)}
                  value={values.place}
                  onValueChange={(place) => place && set({ place: place as HomePlace })}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </fieldset>

      <div className="flex flex-wrap justify-end gap-2">
        {isDraft ? (
          <>
            {button("draft", "Save draft", false)}
            {button("publish", values.when === "later" ? "Schedule" : "Publish", true)}
          </>
        ) : (
          button("save", "Save changes", true)
        )}
      </div>
    </div>
  );
}
