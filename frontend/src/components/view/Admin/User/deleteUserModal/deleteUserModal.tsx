import { useEffect } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

import useDeleteUserModal from "./useDeleteUserModal";

interface PropsTypes {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    name: string;
    id: string;
}

const DeleteUserModal = ({
    open,
    onOpenChange,
    name,
    id,
}: PropsTypes) => {
    const {
        handleDeleteUser,
        isPendingDeleteUser,
        isSuccessDeleteUser,
    } = useDeleteUserModal();

    useEffect(() => {
        if (isSuccessDeleteUser && open) {
            onOpenChange(false);
        }
    }, [isSuccessDeleteUser, open, onOpenChange]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="font-bold text-red-600">
                        Delete User
                    </DialogTitle>

                    <DialogDescription>
                        This action will permanently delete the selected user.
                    </DialogDescription>
                </DialogHeader>

                <Separator />

                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                    <div className="flex items-start gap-3">
                        <div className="rounded-full bg-red-100 p-2">
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                        </div>

                        <div className="space-y-2">
                            <h3 className="font-semibold text-red-700">
                                Are you sure?
                            </h3>

                            <p className="text-sm text-muted-foreground">
                                This action cannot be undone. The selected
                                user will be permanently removed from
                                RentHouse.
                            </p>

                            <div className="rounded-md border bg-white px-3 py-2">
                                <p className="text-xs text-muted-foreground">
                                    User
                                </p>

                                <p className="font-medium">{name}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <Separator />

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isPendingDeleteUser}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => handleDeleteUser(id)}
                        disabled={isPendingDeleteUser}
                    >
                        {isPendingDeleteUser ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Deleting...
                            </>
                        ) : (
                            "Delete User"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default DeleteUserModal;