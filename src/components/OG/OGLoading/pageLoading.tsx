import styles from './pageLoading.module.css'
export default function OGPageLoading(){

  return <div className="flex flex-col justify-center items-center h-screen">
    <div className={styles.loader}></div>
  </div>
}