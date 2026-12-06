<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import vuetify from '@/plugins/vuetify'
import { useCustomizerStore } from '@/stores/customizer'
import { api } from '@/services/api'

const customizerStore = useCustomizerStore()

const currentTheme = computed(() =>
  vuetify.theme.themes.value[customizerStore.getActTheme]
)

const groupName = ref<string[]>([])
const seriesData = ref<Array<{ name: string; data: number[] }>>([])

const isLoading = ref(true)
const loadError = ref<string | null>(null)

const chartHeight = 300

// Persian labels
const seriesLabels: Record<string, string> = {
  TEMPORARY_REGISTRATION: 'ثبت موقت',
  PENDING_PROCESS: 'در انتظار پردازش',
  CORRECT_FROM_REGION: 'اصلاح از منطقه',
  CORRECT_FROM_BRANCH: 'اصلاح از شعبه',
  APPROVED: 'تایید شده',
  REJECTED: 'رد شده',
  DELETED: 'حذف شده',
  AWAITING_START_CARTABLE: 'در انتظار شروع کارتابل'
}

onMounted(async () => {
  isLoading.value = true
  loadError.value = null

  try {
    const res = await api.user.getLoanRequestCount()

    if (res?.status === 200) {
      const data = res.data

      if (Array.isArray(data?.requestType)) {
        groupName.value = data.requestType
      }

      if (Array.isArray(data?.series)) {
        const length = groupName.value.length

        seriesData.value = data.series.map((item: any) => ({
          name: seriesLabels[item.name] || item.name,
          data: Array.isArray(item.data)
            ? item.data.slice(0, length).map((n: unknown) => {
                const num = Number(n)
                return Number.isFinite(num) ? num : 0
              })
            : []
        }))
      }
    }

    if (!groupName.value.length) {
      groupName.value = ['بدون داده']
      seriesData.value = [{ name: '—', data: [0] }]
    }
  } catch (err: unknown) {
    loadError.value =
      (err as { message?: string })?.message || 'خطا در دریافت داده ها'

    groupName.value = ['—']
    seriesData.value = [{ name: 'خطا', data: [0] }]
  } finally {
    isLoading.value = false
  }
})

const chartOptions = computed(() => ({
  chart: {
    type: 'bar',
    stacked: true,
    fontFamily: 'inherit',
    foreColor: currentTheme.value.colors.darkText,
    parentHeightOffset: 0,
    toolbar: { show: false }
  },

  colors: [
    currentTheme.value.colors.primary900,
    currentTheme.value.colors.primary800,
    currentTheme.value.colors.primary700,
    currentTheme.value.colors.primary600,
    currentTheme.value.colors.primary500,
    currentTheme.value.colors.primary400,
    currentTheme.value.colors.primary300,
    currentTheme.value.colors.primary200
  ],

  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: '50%'
    }
  },

  xaxis: {
    type: 'category',
    categories: groupName.value
  },

  legend: {
    show: true,
    position: 'bottom',
    height: 60,
    fontFamily: 'vazir, sans-serif'
  },

  fill: {
    type: 'solid'
  },

  dataLabels: {
    enabled: false
  },

  grid: {
    show: true
  },

  tooltip: {
    theme: 'dark'
  }
}))
</script>

<template>
  <v-card elevation="0">
    <v-card>
      <v-card-text>

        <v-row>
          <v-col cols="12">
            <span class="text-subtitle-2 text-disabled font-weight-bold">
              آمار پرونده های ثبت شده
            </span>

            <h3 class="text-h3 mt-1">
              بر اساس نوع مصوبه
            </h3>
          </v-col>
        </v-row>

        <div class="chart-container mt-4">

          <template v-if="isLoading">
            <div class="d-flex justify-center py-8">
              <v-progress-circular
                indeterminate
                color="primary"
                size="40"
              />
            </div>
          </template>

          <template v-else-if="!loadError">
            <apexchart
              type="bar"
              :height="chartHeight"
              :options="chartOptions"
              :series="seriesData"
              :key="JSON.stringify(seriesData)"
              class="chart-wrapper"
            />
          </template>

          <v-alert
            v-else
            type="warning"
            class="mt-4"
            :text="loadError"
            variant="tonal"
          />

        </div>

      </v-card-text>
    </v-card>
  </v-card>
</template>

<style scoped lang="scss">
.chart-container {
  padding: 8px;
}

.chart-wrapper {
  margin-bottom: 16px;
}

:deep(.apexcharts-legend) {
  padding: 12px !important;
}

:deep(.apexcharts-legend-series) {
  margin: 6px 10px !important;
}

:deep(.apexcharts-legend-text) {
  font-size: 13px !important;
}

:deep(.apexcharts-chart) {
  padding: 8px;
}
</style>
