import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ComboboxField } from "@/components/ui/combobox-field";
import { DatePickerField } from "@/components/ui/date-picker-field";
import { DialogModal } from "@/components/ui/dialog-modal";
import { FieldCheckbox } from "@/components/ui/field-checkbox";
import { FieldRadio } from "@/components/ui/field-radio";
import { FieldSwitch } from "@/components/ui/field-switch";
import { PasswordField } from "@/components/ui/password-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { TextareaField } from "@/components/ui/textarea-field";
import { DataTableSelectionDemo } from "@/registry/demos/datatable-selection-demo";

// Rendered in an iframe by /theme-generator, which sets the CSS variables and
// the `dark` class on <html>. It has to be its own document because popovers,
// selects and dialogs portal to <body>. __root.tsx turns off the site's own
// light/dark switching here.
export const Route = createFileRoute("/theme-preview")({
  head: () => ({
    meta: [
      { title: "Theme preview — nekode/ui" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ThemePreview,
});

// The docs site prints hard offset shadows. Users get Tailwind's default ones,
// so show those here. The site also reserves a scrollbar gutter, which would
// show up as an unthemed strip in the frame.
const previewCss = `
html { scrollbar-gutter: auto; background: var(--background); }
.shadow-xs { --tw-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05); }
.shadow-sm { --tw-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1); }
.shadow-md { --tw-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); }
.shadow-lg { --tw-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); }
`;

const frameworks = [
  { label: "Next.js", value: "nextjs" },
  { label: "TanStack Start", value: "tanstack-start" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" },
];

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function ThemePreview() {
  const [framework, setFramework] = React.useState<string>();
  const [dialogOpen, setDialogOpen] = React.useState(false);

  return (
    <main className="grid items-start gap-6 p-4 sm:p-6 md:grid-cols-2">
      <style>{previewCss}</style>

      <Panel title="Create account" description="Start your free workspace.">
        <TextField label="Name" placeholder="Alya Putri" />
        <TextField
          label="Email"
          defaultValue="alya@"
          error="Enter a valid email address."
        />
        <PasswordField label="Password" placeholder="At least 8 characters" />
        <SelectField
          label="Role"
          placeholder="Select a role"
          options={[
            { label: "Admin", value: "admin" },
            { label: "Editor", value: "editor" },
            { label: "Viewer", value: "viewer" },
          ]}
        />
        <FieldCheckbox label="Accept terms and conditions" defaultChecked />
        <Button>Create account</Button>
      </Panel>

      <div className="grid min-w-0 gap-6">
        <Panel title="Buttons">
          <div className="flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
          </div>
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            Open dialog
          </Button>
          <DialogModal
            open={dialogOpen}
            setOpen={setDialogOpen}
            title="Edit profile"
            description="Dialogs use the popover colors."
            size="sm"
          >
            <TextField label="Display name" defaultValue="Alya Putri" />
          </DialogModal>
        </Panel>

        <Panel title="Notifications">
          <FieldSwitch
            label="Product updates"
            description="News about features and releases."
            defaultChecked
          />
          <FieldRadio
            label="Send by"
            defaultValue="email"
            options={[
              { value: "email", label: "Email" },
              { value: "push", label: "Push notification" },
            ]}
          />
        </Panel>
      </div>

      <Panel title="Members">
        <DataTableSelectionDemo />
      </Panel>

      <Panel title="New project">
        <ComboboxField
          label="Framework"
          placeholder="Select a framework"
          options={frameworks}
          value={framework as string}
          onValueChange={setFramework}
        />
        <DatePickerField label="Due date" />
        <TextareaField label="Notes" placeholder="What is this project for?" />
        <div className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
          Muted surface with muted text.
        </div>
      </Panel>
    </main>
  );
}
