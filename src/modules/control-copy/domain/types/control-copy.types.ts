export interface CreateControlCopyData {
    documentVersionId: string;
    designation: string;
    title: string;
    amendments: string | null;
    approvalDate: string;
    plannedReviewDate: string | null;
    developerGroupIds: string[];
    applicableGroupIds: string[];
    standardFileId: string | null;
}

export interface UpdateControlCopyData {
    designation?: string;
    title?: string;
    amendments?: string | null;
    approvalDate?: string;
    plannedReviewDate?: string | null;
    developerGroupIds?: string[];
    applicableGroupIds?: string[];
    standardFileId?: string | null;
}
