apiVersion: v1
kind: Secret
metadata:
  name: {{ include "kalma-mlir-backend.fullname" . }}
type: Opaque
stringData:
  AUTH_HOST: {{ .Values.secrets.AUTH_HOST | quote }}
  AUTH_ORG_ID: {{ .Values.secrets.AUTH_ORG_ID | quote }}
  AUTH_PROJ_ID: {{ .Values.secrets.AUTH_PROJ_ID | quote }}
  AUTH_MANAGER_PAT: {{ .Values.secrets.AUTH_MANAGER_PAT | quote }}
  DB_HOST: {{ .Values.secrets.DB_HOST | quote }}
  DB_PORT: {{ .Values.secrets.DB_PORT | quote }}
  DB_USER: {{ .Values.secrets.DB_USER | quote }}
  DB_PASSWORD: {{ .Values.secrets.DB_PASSWORD | quote }}
  DB_NAME: {{ .Values.secrets.DB_NAME | quote }}
  MINIO_HOST: {{ .Values.secrets.MINIO_HOST | quote }}
  MINIO_ACCESS_KEY: {{ .Values.secrets.MINIO_ACCESS_KEY | quote }}
  MINIO_SECRET_KEY: {{ .Values.secrets.MINIO_SECRET_KEY | quote }}
  MINIO_BUCKET: {{ .Values.secrets.MINIO_BUCKET | quote }}
  NATS_HOST: {{ .Values.secrets.NATS_HOST | quote }}
  NATS_USERNAME: {{ .Values.secrets.NATS_USERNAME | quote }}
  NATS_PASSWORD: {{ .Values.secrets.NATS_PASSWORD | quote }}
  LAMBDA_IMG_RESIZE_HOST: {{ .Values.secrets.LAMBDA_IMG_RESIZE_HOST | quote }}
