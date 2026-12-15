import { RefObject } from "react";
import { Download, MoreVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

export default function TranslatorMediaActions({ preview, name, mime, media, speed, onSpeed, onDelete, disabled }: {
  preview: string; name: string; mime: string; media: RefObject<HTMLMediaElement>; speed: number;
  onSpeed: (speed: number) => void; onDelete: () => void; disabled: boolean;
}) {
  const download = () => {
    const extension = mime.includes("mp4") ? "mp4" : mime.includes("ogg") ? "ogg" : mime.includes("wav") ? "wav" : mime.includes("png") ? "png" : mime.includes("jpeg") ? "jpg" : "webm";
    const link = document.createElement("a"); link.href = preview;
    link.download = /\.[a-z0-9]+$/i.test(name) ? name : `${name}.${extension}`;
    link.click();
  };
  return <DropdownMenu>
    <DropdownMenuTrigger asChild><Button variant="outline" size="icon" disabled={disabled} aria-label="Media options"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem onSelect={download}><Download className="mr-2 h-4 w-4" />Download</DropdownMenuItem>
      {!mime.startsWith("image/") && <><DropdownMenuSeparator /><DropdownMenuLabel>Playback speed</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={String(speed)} onValueChange={value => { const next = Number(value); if (media.current) media.current.playbackRate = next; onSpeed(next); }}>
          {[0.5, 0.75, 1, 1.25, 1.5, 2].map(rate => <DropdownMenuRadioItem key={rate} value={String(rate)}>{rate === 1 ? "1× (Normal)" : `${rate}×`}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup></>}
      <DropdownMenuSeparator /><DropdownMenuItem className="text-destructive" onSelect={onDelete}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}