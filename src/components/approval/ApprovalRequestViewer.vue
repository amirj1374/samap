<script lang="ts" setup>
import { api } from '@/services/api';
import type { FacilitiesRequest, GreenLicense, GuaranteeRequest, LcRequest } from '@/types/approval/approvalType';
import { computed, defineAsyncComponent, nextTick, onMounted, ref, watch } from 'vue';

// Use dynamic imports for heavy components
const Facilities = defineAsyncComponent(() => import('@/components/sections/approval/approvalType/Facilities.vue'));
const LetterOfCredit = defineAsyncComponent(() => import('@/components/sections/approval/approvalType/LetterOfCredit.vue'));
const Guarantee = defineAsyncComponent(() => import('@/components/sections/approval/approvalType/Guarantee.vue'));
const GreenLicenseComponent = defineAsyncComponent(() => import('@/components/sections/approval/approvalType/approvalGreenLicense.vue'));

// Props
const props = defineProps<{
  loanRequestId?: string;
  cartableId?: string;
  cartableIdCase?: string;
  period?: boolean;
}>();

// Tab Management
const activeTab = ref('facilities');

// State
const error = ref<string | null>(null);
const showError = ref(false);
const loading = ref(false);

// Refs for child components
const facilitiesRef = ref();
const guaranteeRef = ref();
const lcRef = ref();
const greenLicenseRef = ref();

// Data
const facilitiesData = ref<FacilitiesRequest[]>([]);
const guaranteeData = ref<GuaranteeRequest[]>([]);
const lcData = ref<LcRequest[]>([]);
const greenLicenseData = ref<GreenLicense[]>([]);

// Computed property to check if any data exists
const hasAnyData = computed(() => {
  return facilitiesData.value.length > 0 || guaranteeData.value.length > 0 || lcData.value.length > 0 || greenLicenseData.value.length > 0;
});

// Computed property to determine request type
const requestType = computed(() => {
  if (props.loanRequestId) return 'Loan Request';
  if (props.cartableId) return 'Cartable Request';
  return 'Unknown';
});

// Fetch data from API
const fetchApprovalRequestData = async () => {
  try {
    loading.value = true;

    // Validate that at least one prop is provided
    if (!props.loanRequestId && !props.cartableId && !props.cartableIdCase) {
      throw new Error('Either loanRequestId or cartableId must be provided');
    }

    let response;

    // Fetch data based on which prop is provided
    if (props.loanRequestId) {
      console.log('Fetching loan request detail for ID:', props.loanRequestId);
      response = await api.cartable.getLoanRequestDetail(props.loanRequestId);
    } else if (props.cartableId) {
      console.log('Fetching cartable detail for ID:', props.cartableId);
      response = await api.cartable.getCarableIdtDetail(props.cartableId);
    } else if (props.cartableIdCase) {
      console.log('Fetching cartable detail for ID:', props.cartableIdCase);
      response = await api.cartable.getApprovalByCase(props.cartableIdCase);
    }

    if (response && response.status === 200 && response.data) {
      const data = response.data;
      console.log('data', data);
      // API returns arrays directly, so use them as-is
      facilitiesData.value = Array.isArray(data.facilities) ? data.facilities : [];
      guaranteeData.value = Array.isArray(data.guarantee) ? data.guarantee : [];
      lcData.value = Array.isArray(data.lc) ? data.lc : [];
      greenLicenseData.value = Array.isArray(data.greenLicense) ? data.greenLicense : [];
    }
  } catch (err) {
    console.error('Error fetching approval request data:', err);
    const errorMsg = 'خطا در بارگذاری اطلاعات درخواست مصوبه';
    error.value = errorMsg;
    showError.value = true;
  } finally {
    loading.value = false;
  }
};

// Event handlers - refetch data after operations in ApprovalRequestViewer
async function handleSaveFacility(data: FacilitiesRequest) {
  // Refetch data from API after save
  await fetchApprovalRequestData();
}

async function handleDeleteFacility(item: FacilitiesRequest) {
  // Refetch data from API after delete
  await fetchApprovalRequestData();
}

async function handleEditFacility(item: FacilitiesRequest) {
  console.log('handleEditFacility', item);
  // Refetch data from API when editing
  await fetchApprovalRequestData();
}

async function handleSaveLC(data: LcRequest) {
  // Refetch data from API after save
  await fetchApprovalRequestData();
}

async function handleDeleteLC(item: LcRequest) {
  // Refetch data from API after delete
  await fetchApprovalRequestData();
}

async function handleEditLC(item: LcRequest) {
  // Refetch data from API when editing
  await fetchApprovalRequestData();
}

async function handleSaveGuarantee(data: GuaranteeRequest) {
  // Refetch data from API after save
  await fetchApprovalRequestData();
}

async function handleDeleteGuarantee(item: GuaranteeRequest) {
  // Refetch data from API after delete
  await fetchApprovalRequestData();
}

async function handleEditGuarantee(item: GuaranteeRequest) {
  // Refetch data from API when editing
  await fetchApprovalRequestData();
}

async function handleSaveGreenLicense(data: GreenLicense) {
  // Refetch data from API after save
  await fetchApprovalRequestData();
}

async function handleDeleteGreenLicense(item: GreenLicense) {
  // Refetch data from API after delete
  await fetchApprovalRequestData();
}

async function handleEditGreenLicense(item: GreenLicense) {
  // Refetch data from API when editing
  await fetchApprovalRequestData();
}

// Watch for active tab changes to set data in child components
watch(activeTab, async (newTab) => {
  await nextTick();
  if (newTab === 'facilities' && facilitiesData.value.length > 0 && facilitiesRef.value) {
    facilitiesRef.value.facilities = facilitiesData.value;
  }
  if (newTab === 'guarantee' && guaranteeData.value.length > 0 && guaranteeRef.value) {
    guaranteeRef.value.guarantee = guaranteeData.value;
  }
  if (newTab === 'lc' && lcData.value.length > 0 && lcRef.value) {
    lcRef.value.lc = lcData.value;
  }
  if (newTab === 'greenLicense' && greenLicenseData.value.length > 0 && greenLicenseRef.value) {
    greenLicenseRef.value.greenLicense = greenLicenseData.value;
  }
});

// Watch for data changes and set in child components when they become available
watch(
  [facilitiesData, guaranteeData, lcData, greenLicenseData],
  async () => {
    await nextTick();
    if (facilitiesData.value.length > 0 && facilitiesRef.value) {
      facilitiesRef.value.facilities = facilitiesData.value;
    }
    if (guaranteeData.value.length > 0 && guaranteeRef.value) {
      guaranteeRef.value.guarantee = guaranteeData.value;
    }
    if (lcData.value.length > 0 && lcRef.value) {
      lcRef.value.lc = lcData.value;
    }
    if (greenLicenseData.value.length > 0 && greenLicenseRef.value) {
      greenLicenseRef.value.greenLicense = greenLicenseData.value;
    }
  },
  { deep: true }
);

// Watch for refs to be available and set data
watch(
  [facilitiesRef, guaranteeRef, lcRef, greenLicenseRef],
  async () => {
    await nextTick();
    if (facilitiesData.value.length > 0 && facilitiesRef.value) {
      facilitiesRef.value.facilities = facilitiesData.value;
    }
    if (guaranteeData.value.length > 0 && guaranteeRef.value) {
      guaranteeRef.value.guarantee = guaranteeData.value;
    }
    if (lcData.value.length > 0 && lcRef.value) {
      lcRef.value.lc = lcData.value;
    }
    if (greenLicenseData.value.length > 0 && greenLicenseRef.value) {
      greenLicenseRef.value.greenLicense = greenLicenseData.value;
    }
  },
  { immediate: true }
);

// Watch for prop changes and refetch data
watch(
  () => [props.loanRequestId, props.cartableId, props.cartableIdCase],
  () => {
    if (props.loanRequestId || props.cartableId || props.cartableIdCase) {
      fetchApprovalRequestData();
    }
  },
  { immediate: true }
);

onMounted(async () => {
  if (props.loanRequestId || props.cartableId) {
    await fetchApprovalRequestData();
  }
});
</script>

<template>
  <div class="approval-section">
    <!-- Loading state -->
    <div v-if="loading" class="d-flex flex-column align-center justify-center pa-8">
      <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
      <p class="mt-4 text-body-1">در حال بارگذاری اطلاعات درخواست مصوبه...</p>
    </div>

    <!-- Content when data is loaded -->
    <div v-else>
      <v-tabs v-model="activeTab" class="mb-2">
        <v-tab value="facilities" v-if="facilitiesData.length > 0">تسهیلات</v-tab>
        <v-tab value="guarantee" v-if="guaranteeData.length > 0">ضمانت‌نامه</v-tab>
        <v-tab value="lc" v-if="lcData.length > 0">اعتبار اسنادی</v-tab>
        <v-tab value="greenLicense" v-if="greenLicenseData.length > 0">تضامین جواز سبز</v-tab>
      </v-tabs>

      <!-- Use v-show to preserve component state when switching tabs -->
      <Facilities
        v-show="activeTab === 'facilities'"
        ref="facilitiesRef"
        :loading="false"
        :readonly="true"
        :period="props.period"
        @save="handleSaveFacility"
        @delete="handleDeleteFacility"
        @edit="handleEditFacility"
        @update:facilities="facilitiesData = $event"
      />
      <Guarantee
        v-show="activeTab === 'guarantee'"
        ref="guaranteeRef"
        :loading="false"
        :readonly="true"
        :period="props.period"
        @save="handleSaveGuarantee"
        @delete="handleDeleteGuarantee"
        @edit="handleEditGuarantee"
        @update:guarantee="guaranteeData = $event"
      />
      <LetterOfCredit
        v-show="activeTab === 'lc'"
        ref="lcRef"
        :loading="false"
        :readonly="true"
        :period="props.period"
        @save="handleSaveLC"
        @delete="handleDeleteLC"
        @edit="handleEditLC"
        @update:lc="lcData = $event"
      />
      <GreenLicenseComponent
        v-show="activeTab === 'greenLicense'"
        ref="greenLicenseRef"
        :loading="false"
        :readonly="true"
        :period="props.period"
        @save="handleSaveGreenLicense"
        @delete="handleDeleteGreenLicense"
        @edit="handleEditGreenLicense"
        @update:greenLicense="greenLicenseData = $event"
      />

      <v-alert v-if="!hasAnyData" type="info" variant="tonal"> هیچ درخواست مصوبه‌ای یافت نشد </v-alert>
    </div>
  </div>

  <v-snackbar v-model="showError" color="error" timeout="5500">
    {{ error }}
  </v-snackbar>
</template>

<style lang="scss" scoped>
@import '@/scss/components/approval';
</style>
