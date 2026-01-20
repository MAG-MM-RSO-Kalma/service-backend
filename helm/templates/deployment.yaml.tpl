apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "kalma-mlir-backend.fullname" . }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ include "kalma-mlir-backend.name" . }}
  template:
    metadata:
      labels:
        app: {{ include "kalma-mlir-backend.name" . }}
    spec:
      #hostAliases:
      #- ip: "10.106.176.41"          # kubectl get svc -n ingress-nginx ### ingress-nginx-controller             NodePort
      #  hostnames:
      #  - "auth.kube.local"
      hostAliases:
      - ip: {{ .Values.overrideHosts.ingressIP }}          # kubectl get svc -n ingress-nginx ### ingress-nginx-controller             NodePort
        hostnames:
        - {{ .Values.secrets.AUTH_HOST }}
        - {{ .Values.secrets.MINIO_HOST }}
      containers:
        - name: kalma-mlir-backend-container
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          imagePullPolicy: {{ .Values.image.pullPolicy }}
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef:
                name: {{ include "kalma-mlir-backend.fullname" . }}
            - secretRef:
                name: {{ include "kalma-mlir-backend.fullname" . }}
            - secretRef:
                name: {{ .Values.secrets.existingSecret | quote }}
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 15
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 5
          resources:
            {{- toYaml .Values.resources | nindent 12 }}
