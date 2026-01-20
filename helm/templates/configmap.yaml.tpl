apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ include "kalma-mlir-backend.fullname" . }}
data:
  PORT: {{ .Values.config.PORT | quote }}
  NODE_ENV: {{ .Values.config.NODE_ENV | quote }}