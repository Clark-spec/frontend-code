import { DoorOpen } from "lucide-react";

type Props = {
  openRoomModal: () => void;
  canRequest: boolean;
};

export default function ActionButtons({
  openRoomModal,
  canRequest,
}: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-2">

     <button
  disabled={!canRequest}
  onClick={openRoomModal}
  className={`flex items-center justify-center gap-2 rounded-xl py-4 font-semibold
    ${canRequest ? "bg-green-600 hover:bg-green-700" : "bg-gray-600 cursor-not-allowed"}
  `}
>
  <DoorOpen size={18} />
  Request Classroom Open
</button>

    </div>
  );
}