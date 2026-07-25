"use client";

import { useMutation } from "@tanstack/react-query";
import { applyJobAction } from "@/app/actions/career-actions";
import { ApplicationSubmitResponse } from "../types";

export const useApplyJob = () => {
  return useMutation<ApplicationSubmitResponse, Error, FormData>({
    mutationFn: async (formData: FormData) => {
      const res = await applyJobAction(formData);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
};
