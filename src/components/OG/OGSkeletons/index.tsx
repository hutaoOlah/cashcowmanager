import styles from './index.module.css'

type SkeletonsProps = {
  className?:any,
  count?:number,
  textClassName?:any,
  defaultImage?:any
}
function OGSkeletons(props:SkeletonsProps){
  return <div className={props.className || styles.defaultClassName}>
    <div className={styles.skeletons}/>
  </div>
}
function OGSkeletonsImage(props:SkeletonsProps){
  return <div className={props.className}>
    <div className={styles.skeletons}>
      <img className={styles.skeletonsImage} src={props.defaultImage}/>
    </div>
  </div>
}
function OGSkeletonsText(props:SkeletonsProps){
  function items(){
    const count = props.count || 1
    let item:any[] = []
    for (let index = 0; index < count; index++) {
      item.push(<div className={`${styles.skeletonsItem} ${props.textClassName}`} key={'skeletonsItem' + index}
        style={{width:index == count - 1 ? '70%' : '90%'}}>
        <div className={styles.skeletons}/>
      </div>)
    }
    return item
  }
  return <div className={props.className}>
    {items()}
  </div>
}
export default OGSkeletons
export {
  OGSkeletonsText,
  OGSkeletonsImage
}