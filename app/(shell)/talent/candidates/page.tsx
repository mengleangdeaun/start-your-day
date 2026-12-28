import CandidatesPage from "./CandidatesPage";

export const metadata = {
    title: "Candidates",
};

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const { status } = await searchParams;
    const initialStatus = typeof status === "string" ? status : "";

    // The key resets the filter when only the ?status= part of the address changes.
    return <CandidatesPage key={initialStatus} initialStatus={initialStatus} />;
}
