"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import CustomFormField, { FormFieldType } from "@/components/CustomFormField";
import SubmitButton from "@/components/SubmitButton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { SelectItem } from "@/components/ui/select";
import { createPatientAlert } from "@/lib/actions/alert.actions";
import { CreatePatientAlertSchema } from "@/lib/validation";
import { PatientAlert } from "@/types/appwrite.types";

type CreatePatientAlertValues = z.infer<typeof CreatePatientAlertSchema>;

const defaultValues: CreatePatientAlertValues = {
  patientName: "",
  alertType: "",
  severity: undefined as unknown as CreatePatientAlertValues["severity"],
  description: "",
};

export const CreatePatientAlertForm = ({
  onAlertCreated,
}: {
  onAlertCreated: (alert: PatientAlert) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CreatePatientAlertValues>({
    resolver: zodResolver(CreatePatientAlertSchema),
    defaultValues,
  });

  const onSubmit = async (values: CreatePatientAlertValues) => {
    setIsLoading(true);

    const result = await createPatientAlert(values);

    if (result.success) {
      form.reset(defaultValues);
      onAlertCreated(result.alert);
      setOpen(false);
      toast.success("Patient alert created successfully.");
    } else {
      toast.error(result.error);
    }

    setIsLoading(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      form.reset(defaultValues);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="shad-primary-btn gap-2">
          <Plus className="size-4" />
          Create Alert
        </Button>
      </DialogTrigger>
      <DialogContent className="shad-dialog max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader className="space-y-3">
          <DialogTitle>Create Patient Alert</DialogTitle>
          <DialogDescription>
            Record a new alert for a patient. All fields are required.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
          >
            <CustomFormField
              fieldType={FormFieldType.INPUT}
              control={form.control}
              name="patientName"
              label="Patient Name"
              placeholder="Enter patient name"
            />

            <CustomFormField
              fieldType={FormFieldType.INPUT}
              control={form.control}
              name="alertType"
              label="Alert Type"
              placeholder="e.g. Medication, Fall Risk"
            />

            <CustomFormField
              fieldType={FormFieldType.SELECT}
              control={form.control}
              name="severity"
              label="Severity"
              placeholder="Select severity"
            >
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </CustomFormField>

            <CustomFormField
              fieldType={FormFieldType.TEXTAREA}
              control={form.control}
              name="description"
              label="Description"
              placeholder="Describe the patient alert"
            />

            <SubmitButton isLoading={isLoading}>Create Alert</SubmitButton>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
