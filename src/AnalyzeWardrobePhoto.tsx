import { useState } from 'react'
import { apiRequest } from './api'
import type { WardrobeCategory } from './types'

type Details = { name:string; category:WardrobeCategory; color:string; style:string; occasions:string[]; confidence:string }
type Props = { image:string; session:unknown; onDetails:(details:Details)=>void }

export function AnalyzeWardrobePhoto({image,session,onDetails}:Props){
 const[busy,setBusy]=useState(false)
 const[error,setError]=useState('')
 if(!image||!session)return null
 const analyze=async()=>{
  const [metadata,data]=image.split(',')
  const mime=metadata.includes('image/png')?'image/png':metadata.includes('image/webp')?'image/webp':'image/jpeg'
  setBusy(true);setError('')
  try{const response=await apiRequest<{details:Details}>('/wardrobe/analyze',{method:'POST',body:JSON.stringify({image_data:data,image_mime:mime})});onDetails(response.details)}catch(e){setError(e instanceof Error?e.message:'Could not prepare details.')}
  finally{setBusy(false)}
 }
 return <div className="ai-suggest-row"><button type="button" className="button button-outline" onClick={()=>void analyze()} disabled={busy}>{busy?'Reading the clothing…':'✳ Suggest details with AI'}</button><small>Review the suggestion before adding the piece.</small>{error&&<span>{error}</span>}</div>
}

