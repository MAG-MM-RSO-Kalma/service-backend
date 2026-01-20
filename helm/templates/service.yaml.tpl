apiVersion: v1
kind: Service
metadata:
  name: {{ include "kalma-mlir-backend.fullname" . }}
spec:
  type: {{ .Values.service.type }}
  selector:
    app: {{ include "kalma-mlir-backend.name" . }}
  ports:
    - port: {{ .Values.service.port }}
      targetPort: {{ .Values.service.targetPort }}