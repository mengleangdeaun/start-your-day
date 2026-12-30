"use client";

import React, { useState } from "react";
import { ExternalLink } from "lucide-react";
import { ChoiceField } from "@/components/shared/choice-field";
import {
  CheckField,
  DialogForm,
  DialogFormProps,
  NumberField,
  TextField,
} from "@/components/shared/form-dialog";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SettingsPage } from "@/components/shared/settings-page";
import { getBranchesAction, saveBranchAction } from "@/app/actions/organization-actions";

import { Branch, BranchPayload, formatLocation, parseLocation } from "../organization";

export default function BranchesPage() {
  return (
    <PermissionGuard permission="manage_branches">
      {/* No delete: the CRM would delete the sales, bookings and payment accounts of the branch too */}
      <SettingsPage<Branch, BranchPayload>
        group="Organization"
        title="Branches"
        description="Where the company works, and how close employees must be to clock in."
        noun="branch"
        queryKey="branches"
        columns={[
          { label: "Code", cell: (branch) => branch.code },
          { label: "City", cell: (branch) => branch.city || "—" },
          { label: "Phone", cell: (branch) => branch.phone || "—" },
          {
            label: "Clock in",
            cell: (branch) =>
              formatLocation(branch.lat, branch.lng) ? `Within ${branch.allowed_radius} m` : "No location",
          },
        ]}
        list={getBranchesAction}
        save={saveBranchAction}
        Form={BranchForm}
      />
    </PermissionGuard>
  );
}

function BranchForm({
  item,
  onSave,
  ...formProps
}: DialogFormProps & { item: Branch | null; onSave: (payload: BranchPayload) => void }) {
  // The Telegram fields are always sent: the CRM erases them when they are left out
  const [form, setForm] = useState({
    name: item?.name ?? "",
    code: item?.code ?? "",
    phone: item?.phone ?? "",
    email: item?.email ?? "",
    address: item?.address ?? "",
    city: item?.city ?? "",
    state: item?.state ?? "",
    country: item?.country ?? "Cambodia",
    zip_code: item?.zip_code ?? "",
    telegram_chat_id: item?.telegram_chat_id ?? "",
    telegram_topic_id: item?.telegram_topic_id ?? "",
  });
  const [businessUnitId, setBusinessUnitId] = useState(item?.business_unit_id ?? null);
  const [location, setLocation] = useState(formatLocation(item?.lat ?? null, item?.lng ?? null));
  const [radius, setRadius] = useState(String(item?.allowed_radius ?? 50));
  const [isActive, setIsActive] = useState(item?.status ?? true);

  const place = parseLocation(location);
  const isLocationWrong = location.trim() !== "" && !place;
  const field = (name: keyof typeof form) => ({
    id: `branch-${name}`,
    value: form[name],
    onChange: (value: string) => setForm((prev) => ({ ...prev, [name]: value })),
    maxLength: 255,
  });

  return (
    <DialogForm
      {...formProps}
      canSubmit={
        [form.name, form.code, form.address, form.city, form.country].every((value) => value.trim()) &&
        !isLocationWrong
      }
      onSubmit={() =>
        onSave({
          ...form,
          business_unit_id: businessUnitId,
          lat: place?.lat ?? null,
          lng: place?.lng ?? null,
          allowed_radius: Number(radius),
          status: isActive,
        })
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField {...field("name")} label="Name *" required />
        <TextField {...field("code")} label="Code *" required />
        <TextField {...field("phone")} label="Phone" type="tel" />
        <TextField {...field("email")} label="Email" type="email" />
      </div>
      {item && form.code.trim() !== item.code && (
        <p role="status" className="text-xs text-warning">
          The QR code at this branch will stop working. Print a new one after you save.
        </p>
      )}
      <ChoiceField
        id="branch-unit"
        label="Business unit"
        kind="business-units"
        value={businessUnitId}
        onChange={setBusinessUnitId}
        allowClear
      />

      <section className="space-y-4">
        <h3 className="text-base font-semibold">Address</h3>
        <TextField {...field("address")} label="Street *" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField {...field("city")} label="City *" required />
          <TextField {...field("state")} label="Province" />
          <TextField {...field("country")} label="Country *" required />
          <TextField {...field("zip_code")} label="Postal code" />
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold">Clock in</h3>
        <div className="space-y-1.5">
          <TextField
            id="branch-location"
            label="Location"
            value={location}
            onChange={setLocation}
            placeholder="11.5564, 104.9282"
            hint="In Google Maps, right-click the building and copy the numbers."
          />
          {isLocationWrong && (
            <p role="alert" className="text-xs text-destructive">
              This is not a location. It should look like 11.5564, 104.9282
            </p>
          )}
          {location.trim() === "" && (
            <p role="status" className="text-xs text-warning">
              Without a location, employees can&apos;t clock in here.
            </p>
          )}
          {place && (
            <a
              href={`https://www.google.com/maps?q=${place.lat},${place.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Check on the map <ExternalLink aria-hidden className="size-3.5" />
            </a>
          )}
        </div>
        <NumberField
          id="branch-radius"
          label="How close (meters) *"
          hint="30 meters are added, because phones are not exact."
          value={radius}
          onChange={setRadius}
          whole
        />
        {item && (
          <p className="text-xs text-muted-foreground">A new location or distance can take a day to work.</p>
        )}
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold">Telegram</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField {...field("telegram_chat_id")} label="Group ID" placeholder="e.g. -1001234567890" />
          <TextField {...field("telegram_topic_id")} label="Topic ID" />
        </div>
      </section>

      <CheckField label="Active" checked={isActive} onChange={setIsActive} />
    </DialogForm>
  );
}
