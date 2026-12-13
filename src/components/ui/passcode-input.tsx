import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
export function PasscodeInput(props:React.ComponentProps<typeof Input>) {
 const [visible,setVisible]=useState(false);
 return <div className="relative"><Input {...props} type={visible?'text':'password'} className={`pr-12 ${props.className||''}`}/><button type="button" aria-label={visible?'Hide event passcode':'Show event passcode'} aria-pressed={visible} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-primary focus-visible:ring-2 focus-visible:ring-ring" onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>;
}
