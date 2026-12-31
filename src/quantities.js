import {assigned} from './decay.js'

// Branch errors arrive in percentage points, dT in the same unit as T.
// Use the larger side for asymmetric errors. Do not round the ratio first.
export function inlineError(value,unc,down){
  return unc!=null&&Math.max(+unc,+(down??unc))>=Math.abs(value)/200
}

const superscript=n=>String(n).replace(/[-\d]/g,d=>d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])
function amount(value,unc,down,full){
  const show=unc!=null&&(full||inlineError(value,unc,down))
  const [number,exponent]=String(value).split(/[Ee]/)
  const places=number.split('.')[1]?.length||0
  const error=v=>exponent?(Number(v)/10**exponent).toFixed(places):v
  const suffix=!show?'':down?' +'+error(unc)+' −'+error(down):' ± '+error(unc)
  if(!exponent)return number+suffix
  return (show?'('+number+suffix+')':number)+' × 10'+superscript(Number(exponent))
}

export function sourceShare(source,full=true){
  const {value,unc,down,op,systematic}=source
  if(value==null)return 'unknown'
  const prefix=op==='~'||systematic?'≈':op||''
  return prefix+amount(value,unc,down,full)+'%'
}

export function branchShare({p,op='',note='',source},full=false){
  if(p==null)return 'Unknown'
  // The quoted error belongs to the original total, never a calculated
  // residual or a share obtained by splitting that total over levels.
  if(assigned.includes(note)&&p!==+source?.value){
    // Keep enough digits near 100 to leave room for the other endpoint.
    const digits=p>99&&p<100?3-Math.floor(Math.log10(100-p)):3
    const share=note==='endf'?Number(p.toPrecision(digits)):p
    return op+share+'%'
  }
  if(source?.display)return op+source.display+'%'
  return op+amount(source?.value??p,source?.unc,source?.down,full)+'%'
}

const units={yr:'year',Myr:'million years',Gyr:'billion years',Tyr:'trillion years',Pyr:'quadrillion years',
  Eyr:'quintillion years',Zyr:'sextillion years',Yyr:'septillion years',d:'day',h:'hour',min:'minute',s:'second'}

export function readableLife(life,detail,full=false){
  return life.replace(/(\d+(?:\.\d+)?(?:e[+-]?\d+)?) ([a-zA-Zµ]+)\b/,(match,value,unit)=>{
    const unc=typeof detail==='string'?detail.replace('#',''):null
    const show=unc!=null&&(full||inlineError(value,unc))
    // Round the converted F-13 time and error together for display only.
    if(!unc&&value.includes('e'))return value+' '+(units[unit]?units[unit]+'s':unit)
    if(unc&&value.includes('e'))value=Number(value).toExponential(1)
    const years=ky=>(Number(ky)*1000).toLocaleString('en-US',{maximumFractionDigits:8})
    const number=unit==='kyr'?years(value)+(show?' ± '+years(unc):''):amount(value,unc,null,full)
    const name=unit==='kyr'?'years':units[unit]||unit
    const plural=units[unit]&&!name.endsWith('s')&&Number(value)!==1?'s':''
    return number+' '+name+plural+(show&&detail.endsWith('#')&&!life.includes('(est.)')?' (est. uncertainty)':'')
  })
}
