# Kubernetes / OpenShift 매니페스트

이 디렉터리는 4단계(배포)에서 채워집니다. 2단계에서는 구조만 잡아 둡니다.

## 예정된 구성

| 리소스 | 종류 | 핵심 설정 |
| --- | --- | --- |
| `frontend` | Deployment + Service + Route | 정적 nginx 이미지, `:8080`, `startup/readiness/liveness` 프로브 |
| `agent-api` | Deployment + Service | `requests` 250m/512Mi 이하, `limits` 1Gi, `/healthz`·`/readyz` 프로브 |
| `sandbox-runner` | Deployment + Service | `runAsNonRoot`, `readOnlyRootFilesystem`, `drop: ["ALL"]`, `:8080` |
| `agent-api` | Secret (외부 주입) | `GEMINI_API_KEY` 등 — **매니페스트에 값 금지** |
| `agent-api` | HorizontalPodAutoscaler (선택) | 레드햇 샌드박스 쿼터(30Gi/3 CPU) 안에서만 |
| 공통 | PodDisruptionBudget | `minAvailable: 1`, `maxUnavailable: 0` 롤링 |

## 배포 대상 주의

`enuehak-dev` OpenShift 프로젝트는 다른 작업(`🧹-레드햇-초기화-및-cline-mcp-구축`)이
사용 중입니다. 이 저장소의 매니페스트는 그 프로젝트에 **아직 적용하지 않습니다**.
배포는 4단계에서 별도 확인을 받고 진행합니다.

## 검증 예정

```bash
kustomize build k8s/base            # 렌더링 확인 (클러스터 접속 없음)
kubectl apply --dry-run=server -k k8s/base
```
