# 3D 모델 뷰어 포트폴리오 (3D Model Viewer Portfolio)

React, TypeScript, 그리고 VTK.js를 활용하여 개발한 **고성능 인터랙티브 3D 모델 뷰어**입니다.  
웹 환경에서 대용량 3D 데이터를 효율적으로 렌더링하고, 사용자가 직접 상호작용할 수 있는 기능을 제공합니다.

---

## 🚀 주요 기능 (Key Features)

### 1. 고성능 측정 도구 (High-Performance Measurement Tool)
-   **거리 측정 (Distance Measurement)**: 사용자가 모델 위의 두 점을 클릭하여 거리를 측정할 수 있습니다.
-   **Direct DOM Manipulation 최적화**: 측정 라벨의 위치 업데이트 시 React 렌더링 사이클을 우회하고 DOM에 직접 접근하여, 카메라 회전 시에도 **60fps의 부드러운 성능**을 유지합니다.
-   **직관적인 시각화**: Cyan(청록색) 컬러의 구(Sphere)와 선(Line)을 사용하여 측정 지점을 명확하게 표시합니다.
-   **지속성 (Persistence)**: 측정 모드를 종료해도 측정 결과가 화면에 유지되어 다른 작업과 병행할 수 있습니다.

### 2. 3D 시각화 및 인터랙션 (3D Visualization & Interaction)
-   **다양한 렌더링 모드**: Surface(면), Wireframe(와이어프레임), Points(점) 모드를 지원하여 모델 구조를 다각도로 분석할 수 있습니다.
-   **방향 마커 (Orientation Marker)**: 좌측 하단에 XYZ 좌표축 위젯을 배치하여 현재 공간감을 직관적으로 파악할 수 있습니다.
-   **카메라 제어**: 궤도 회전(Orbit), 팬(Pan), 줌(Zoom) 기능을 지원하며, `Reset Camera` 버튼으로 초기 시점으로 복귀 가능합니다.

### 3. 실시간 커스터마이징 (Real-time Customization)
-   **배경 및 모델 색상 변경**: Color Picker를 통해 뷰어 배경색과 모델 색상을 실시간으로 변경할 수 있습니다.
-   **반응형 레이아웃**: 브라우저 창 크기에 맞춰 뷰어 사이즈가 자동으로 조절됩니다.

---

## 🛠 기술 스택 (Tech Stack)

-   **Frontend**: React, TypeScript, Vite
-   **3D Graphics**: @kitware/vtk.js
-   **Styling**: Vanilla CSS (High Performance & Flexibility)

---

## 📂 프로젝트 구조 (Project Structure)

```
src/
├── components/
│   ├── Controls/       # UI 컨트롤 패널 (색상 변경, 모드 설정 등)
│   └── VtkViewer/      # 핵심 3D 뷰어 로직 (VTK.js 통합)
├── utils/
│   └── vtkUtils.ts     # VTK 관련 헬퍼 함수 (Actor 생성 로직 분리)
├── App.tsx             # 전역 상태 관리
└── index.css           # 전역 스타일
```

---

## 📦 설치 및 실행 방법 (Installation & Usage)

**1. 프로젝트 클론 및 의존성 설치**

```bash
npm install
```

**2. 개발 서버 실행**

```bash
npm run dev
```

**3. 브라우저 접속**
-   http://localhost:5174 로 접속하여 3D 뷰어를 확인합니다.

---

## 💡 개발 포인트 (Development Highlights)

-   **모듈화 (Modular Architecture)**: 복잡한 VTK 액터 생성 로직을 `src/utils/vtkUtils.ts`로 분리하여 코드의 가독성과 재사용성을 높였습니다.
-   **성능 최적화 (Optimization)**: `requestAnimationFrame`나 React의 State 업데이트 대신, 이벤트 리스너에서 직접 DOM 스타일을 변경하는 방식을 채택하여 오버헤드를 최소화했습니다.
