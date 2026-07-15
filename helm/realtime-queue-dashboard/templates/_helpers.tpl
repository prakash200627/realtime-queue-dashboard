{{- define "rq.name" -}}realtime-queue-dashboard{{- end -}}
{{- define "rq.secret" -}}{{ required "existingSecret is required" .Values.existingSecret }}{{- end -}}
