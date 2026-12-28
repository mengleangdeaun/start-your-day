"use client";

import { useMutation } from "@tanstack/react-query";
import { applyJobAction } from "@/app/actions/career-actions";
import { ApplicationSubmitResponse } from "../types";

export const useApplyJob = () => {
  return useMutation<ApplicationSubmitResponse, Error, FormData>({
    mutationFn: async (formData: FormData) => {
      const res = await applyJobAction(formData);
      // Only what the CRM says about the form itself is worth showing; the rest is a technical fault
      if (!res.success) throw new Error(res.status && res.status < 500 ? res.error : "");
      return res.data;
    },
  });
};
