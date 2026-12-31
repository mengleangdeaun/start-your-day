"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { CheckField, DialogForm, FormDialog } from "@/components/shared/form-dialog";

import { MAX_SHORTCUTS, shortcutCookie, shortcutGroups, shortcuts, startShortcuts } from "../quick-menu";
import { iconBoxClass } from "./side-link";

const YEAR = 365 * 24 * 60 * 60;

/** `saved` comes from the server, so that the right shortcuts are there from the start. */
export function QuickMenu({ saved, userId }: { saved: string[]; userId: number }) {
  const [urls, setUrls] = useState(saved);
  const [isOpen, setIsOpen] = useState(false);

  const save = (chosen: string[]) => {
    document.cookie = `${shortcutCookie(userId)}=${encodeURIComponent(chosen.join(","))}; path=/; max-age=${YEAR}; SameSite=Lax`;
    setUrls(chosen);
    setIsOpen(false);
  };

  return (
    <section aria-labelledby="quick-menu" className="min-w-0 space-y-3">
      <div className="flex h-9 items-center justify-between gap-2">
        <h2 id="quick-menu" className="font-semibold">
          Quick menu
        </h2>
        <Button variant="ghost" size="sm" aria-label="Change quick menu" onClick={() => setIsOpen(true)}>
          <Pencil />
          Change
        </Button>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 2xl:grid-cols-4">
        {urls.map((url) => {
          const { title, group, icon: Icon } = shortcuts.get(url)!;
          return (
            <li key={url}>
              <Link href={url} className="group flex h-full flex-col gap-4 rounded-xl bg-card p-4 sm:p-5">
                <span className={iconBoxClass}>
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium wrap-break-word">{title}</span>
                  <span className="block text-xs text-muted-foreground">{group}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <FormDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Change quick menu"
        description={`Choose up to ${MAX_SHORTCUTS} pages. They stay in this browser.`}
      >
        <ChooseShortcuts before={urls} onSave={save} onCancel={() => setIsOpen(false)} />
      </FormDialog>
    </section>
  );
}

function ChooseShortcuts({ before, onSave, onCancel }: {
  before: string[];
  onSave: (urls: string[]) => void;
  onCancel: () => void;
}) {
  const { hasPermission } = useAuth();
  const [chosen, setChosen] = useState(before);
  const isFull = chosen.length >= MAX_SHORTCUTS;

  return (
    <DialogForm
      submitLabel="Save"
      isSaving={false}
      canSubmit={chosen.length > 0}
      onSubmit={() => onSave(chosen)}
      onCancel={onCancel}
    >
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-muted-foreground">
          {`${chosen.length} of ${MAX_SHORTCUTS} chosen`}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => setChosen(startShortcuts(hasPermission))}>
          Use the start set
        </Button>
      </div>
      {shortcutGroups.map(({ title: group, items }) => {
        const allowed = items.filter(({ permission }) => hasPermission(permission));
        return (
          allowed.length > 0 && (
            <fieldset key={group}>
              <legend className="mb-1 text-sm font-semibold">{group}</legend>
              <div className="grid gap-x-4 sm:grid-cols-2">
                {allowed.map(({ title, url }) => (
                  <CheckField
                    key={url}
                    label={title}
                    checked={chosen.includes(url)}
                    disabled={isFull && !chosen.includes(url)}
                    onChange={(isChosen) =>
                      setChosen(isChosen ? [...chosen, url] : chosen.filter((other) => other !== url))
                    }
                  />
                ))}
              </div>
            </fieldset>
          )
        );
      })}
    </DialogForm>
  );
}
