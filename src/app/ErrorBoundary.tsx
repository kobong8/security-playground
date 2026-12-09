import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state = {failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  render() {
    if (!this.state.failed) return this.props.children
    return <main><section className="panel" role="alert">
      <h1>화면을 열지 못했습니다</h1>
      <p>페이지를 다시 열어 콘텐츠를 불러올 수 있습니다.</p>
      <button onClick={()=>window.location.reload()}>다시 불러오기</button>
    </section></main>
  }
}
