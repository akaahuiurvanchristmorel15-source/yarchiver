import { Head, usePage } from "@inertiajs/react";
import UploadModal from "@/components/UploadModal";

interface CategoryOption {
    id: number;
    name: string;
}

interface PageProps {
    categories: CategoryOption[];
    [key: string]: unknown;
}

export default function CreateDocumentPage() {
    const { categories } = usePage<PageProps>().props;

    return (
        <>
            <Head title="Déposer un document" />
            <UploadModal categories={categories ?? []} />
        </>
    );
}
